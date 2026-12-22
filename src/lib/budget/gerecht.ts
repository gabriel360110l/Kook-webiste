import { dietFlags } from "../diet";
import { normalizeName } from "../shopping";
import type { Ingredient } from "../types";
import { KAST, PRODUCTEN, type Kast, type Product } from "./producten";
import type { Allergeen, Apparaat, Gerecht, Soort, Voeding } from "./types";

const GEWICHT: Record<string, number> = { g: 1, gr: 1, gram: 1, kg: 1000, kilo: 1000, ml: 1, cl: 10, dl: 100, l: 1000, liter: 1000 };
const LEPEL: Record<string, number> = { el: 15, eetlepel: 15, eetlepels: 15, tl: 5, theelepel: 5, theelepels: 5 };
/** Van een laagje frituurolie eet je maar een klein deel op. */
const MAX_OLIE_PER_PERSOON = 15;
const NIETS = /^((ijs)?koud|lauw|warm|heet|kokend)? ?water$|satéprikkers|ijsblokjes|^zwarte peperkorrels$/;

/** Zoekt het winkelproduct bij een ingrediëntnaam. null = kennen we niet. */
export function vindProduct(naam: string): Product | null {
  const n = normalizeName(naam);
  return PRODUCTEN.find((p) => p.match.test(n)) ?? null;
}

export function vindKast(naam: string): Kast | null {
  const n = normalizeName(naam);
  return KAST.find((k) => k.match.test(n)) ?? null;
}

/** "2 blikken" kikkererwten → 800. null = deze eenheid kennen we niet bij dit product. */
export function gram(hoeveel: number | null, eenheid: string, maten: Record<string, number>): number | null {
  const u = eenheid.trim().toLowerCase().replace(/\.$/, "");
  if (hoeveel === null) return maten[u] ?? null;
  if (u in maten) return hoeveel * maten[u];
  if (u in GEWICHT) return hoeveel * GEWICHT[u];
  if (u in LEPEL) return hoeveel * LEPEL[u];
  return null;
}

export interface Ontleed {
  nodig: Record<string, number>;
  kast: string[];
  allergenen: Allergeen[];
  soorten: Soort[];
  /** Voor het hele recept, niet per portie. */
  voeding: Voeding;
  /** Namen die we niet herkennen. Leeg = we kunnen er prijs en voeding bij geven. */
  onbekend: string[];
}

export function ontleed(ingredienten: Ingredient[], porties: number): Ontleed {
  const nodig: Record<string, number> = {};
  const kast = new Set<string>();
  const allergenen = new Set<Allergeen>();
  const soorten = new Set<Soort>();
  const onbekend: string[] = [];
  const som = [0, 0, 0, 0];
  const eet = (per100: readonly number[], g: number) => per100.forEach((v, i) => (som[i] += (v * g) / 100));

  for (const ing of ingredienten) {
    const naam = normalizeName(ing.name);
    if (!naam || NIETS.test(naam)) continue;
    // De voorraadkast gaat voor: "gemberpoeder" is geen verse gember, "rijstazijn" geen rijst.
    const k = vindKast(ing.name);
    if (k) {
      kast.add(k.naam);
      k.allergenen.forEach((a) => allergenen.add(a));
      let g = gram(ing.quantity, ing.unit, {}) ?? 0;
      if (/olie/i.test(k.naam)) g = Math.min(g, MAX_OLIE_PER_PERSOON * porties);
      eet(k.voeding, g);
      continue;
    }
    const p = vindProduct(ing.name);
    let g = p ? gram(ing.quantity, ing.unit, p.maten) : null;
    if (!p || g === null) {
      onbekend.push(ing.name);
      continue;
    }
    // Gekookte rijst en pasta wegen bijna drie keer zo veel als droge.
    if (/^gekookte /.test(naam) && p.id === "rijst") g *= 0.36;
    nodig[p.id] = (nodig[p.id] ?? 0) + g;
    p.allergenen.forEach((a) => allergenen.add(a));
    p.soort.forEach((s) => soorten.add(s));
    eet(p.voeding, g);
  }
  return {
    nodig,
    kast: [...kast],
    allergenen: [...allergenen],
    soorten: [...soorten],
    voeding: { kcal: som[0], eiwit: som[1], koolhydraten: som[2], vet: som[3] },
    onbekend,
  };
}

/** Voedingswaarde per portie, of null als we niet alles herkennen (liever niets dan een fout getal). */
export function voedingPerPortie(ingredienten: Ingredient[], porties: number | null): Voeding | null {
  if (!porties || porties < 1 || !ingredienten.length) return null;
  const o = ontleed(ingredienten, porties);
  if (o.onbekend.length || o.voeding.kcal <= 0) return null;
  return perPortie(o.voeding, porties);
}

function perPortie(v: Voeding, porties: number): Voeding {
  const r = (x: number) => Math.round(x / porties);
  return { kcal: Math.round(v.kcal / porties / 10) * 10, eiwit: r(v.eiwit), koolhydraten: r(v.koolhydraten), vet: r(v.vet) };
}

export function apparatenIn(stappen: string[]): Apparaat[] {
  const t = stappen.join(" ").toLowerCase();
  const uit: Apparaat[] = [];
  if (/\boven(?!schaal)|bak (in|uit) de oven/.test(t)) uit.push("oven");
  if (/blender|staafmixer|keukenmachine|foodprocessor|pureer|mixer/.test(t)) uit.push("blender");
  if (!uit.includes("oven") || /\bpan\b|koekenpan|wok|fruit de|bak de|kook/.test(t)) uit.unshift("kookplaat");
  return uit;
}

export interface Bron {
  id: string;
  titel: string;
  foto: string;
  minuten: number | null;
  porties: number | null;
  /** Bij Ontdek staat het dieet vast; bij eigen recepten leiden we het af. */
  dieet?: Gerecht["dieet"];
  favoriet?: boolean;
  ingredienten: Ingredient[];
  stappen: string[];
}

/** null als er iets in zit dat we niet kennen: dan kunnen we geen eerlijke prijs geven. */
export function maakGerecht(b: Bron): Gerecht | null {
  if (!b.porties || b.porties < 1) return null;
  const o = ontleed(b.ingredienten, b.porties);
  if (o.onbekend.length || !Object.keys(o.nodig).length) return null;
  let dieet = b.dieet;
  if (!dieet) {
    const f = dietFlags([b.titel, ...b.ingredienten.map((i) => i.name)]);
    const soorten = o.soorten;
    dieet = f.meat || soorten.some((s) => s !== "vis") ? "vlees" : f.fish || soorten.includes("vis") || o.allergenen.includes("vis") ? "vis" : f.dairy || f.egg || o.allergenen.includes("melk") || o.allergenen.includes("ei") ? "vega" : "vegan";
  }
  return {
    id: b.id,
    titel: b.titel,
    foto: b.foto,
    minuten: b.minuten,
    porties: b.porties,
    dieet,
    favoriet: !!b.favoriet,
    soorten: o.soorten,
    allergenen: o.allergenen,
    apparaten: apparatenIn(b.stappen),
    nodig: o.nodig,
    kast: o.kast,
    voeding: perPortie(o.voeding, b.porties),
  };
}
