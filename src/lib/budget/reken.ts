import { PRODUCTEN, type Product } from "./producten";
import { WINKELS, type Allergeen, type Gerecht, type Voorkeuren, type WinkelId } from "./types";

const PER_ID = new Map(PRODUCTEN.map((p) => [p.id, p]));

/** Bijgerechten en hapjes: lekker, maar geen avondeten. */
const GEEN_AVONDETEN = new Set(["tabouleh", "baba-ghanoush", "hummus", "guacamole", "gazpacho", "rice-and-peas", "fattoush", "ceviche", "miso-soep"].map((s) => `ontdek:${s}`));

export interface Regel {
  product: Product;
  /** Wat de recepten vragen, in gram of ml. */
  nodig: number;
  /** Inhoud van één verpakking. */
  inhoud: number;
  aantal: number;
  prijs: number;
  geschat: boolean;
}

/** Eén maaltijd in de week. Bij vooruit koken staat hetzelfde gerecht er twee keer in. */
export type Menu = Gerecht[];

/** Hoeveel verpakkingen je koopt om `nodig` gram of ml te hebben, en wat dat kost. */
export function koop(product: Product, nodig: number, winkel: WinkelId): Regel {
  const [prijs, inhoud, geschat] = product.prijs[winkel];
  // Voor een paar gram te weinig koop je geen tweede pak.
  const aantal = Math.max(1, Math.ceil(nodig / inhoud - 0.05));
  return { product, nodig, inhoud, aantal, prijs: aantal * prijs, geschat: !!geschat };
}

/** Alles wat je koopt voor deze maaltijden, in hele verpakkingen. */
export function boodschappen(menu: Menu, winkel: WinkelId, personen: number): Regel[] {
  const nodig = new Map<string, number>();
  for (const g of menu) for (const [id, hoeveel] of Object.entries(g.nodig)) nodig.set(id, (nodig.get(id) ?? 0) + (hoeveel * personen) / g.porties);
  const uit: Regel[] = [];
  for (const [id, n] of nodig) {
    const product = PER_ID.get(id);
    if (product) uit.push(koop(product, n, winkel));
  }
  return uit;
}

export function kosten(menu: Menu, winkel: WinkelId, personen: number): number {
  return boodschappen(menu, winkel, personen).reduce((som, r) => som + r.prijs, 0);
}

/** Verdeelt het totaal over de maaltijden, naar wat elk gerecht van een product gebruikt. Samen precies het totaal. */
export function prijsPerMaaltijd(menu: Menu, winkel: WinkelId, personen: number): number[] {
  const regels = new Map(boodschappen(menu, winkel, personen).map((r) => [r.product.id, r]));
  return menu.map((g) =>
    Object.entries(g.nodig).reduce((som, [id, n]) => {
      const r = regels.get(id);
      return r ? som + (r.prijs * ((n * personen) / g.porties)) / r.nodig : som;
    }, 0),
  );
}

export function past(g: Gerecht, v: Voorkeuren): boolean {
  if (GEEN_AVONDETEN.has(g.id)) return false;
  if (v.dieet === "pesco" && g.dieet === "vlees") return false;
  if (v.dieet === "vega" && g.dieet !== "vega" && g.dieet !== "vegan") return false;
  if (v.dieet === "vegan" && g.dieet !== "vegan") return false;
  if (v.zonder.some((a: Allergeen) => g.allergenen.includes(a))) return false;
  if (v.dieet === "alles" && g.soorten.some((s) => !v.soorten.includes(s))) return false;
  if (v.dieet === "pesco" && g.soorten.includes("vis") && !v.soorten.includes("vis")) return false;
  return g.apparaten.every((a) => v.apparaten.includes(a));
}

export const kandidaten = (alle: Gerecht[], v: Voorkeuren) => alle.filter((g) => past(g, v));

/** Hoeveel verschillende gerechten je kookt. */
export const aantalGerechten = (v: Pick<Voorkeuren, "dagen" | "vooruit">) => (v.vooruit ? Math.ceil(v.dagen.length / 2) : v.dagen.length);

/** Zet gerechten uit over de dagen: bij vooruit koken eet je elk gerecht twee dagen achter elkaar. */
export function overDagen(gerechten: Gerecht[], v: Pick<Voorkeuren, "dagen" | "vooruit">): Menu {
  if (!gerechten.length) return [];
  return v.dagen.map((_, i) => gerechten[(v.vooruit ? Math.floor(i / 2) : i) % gerechten.length]);
}

type Random = () => number;

function schud<T>(lijst: T[], random: Random): T[] {
  const a = [...lijst];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Ruilt steeds het gerecht dat het meest scheelt, tot het budget past of het niet goedkoper kan. */
function maakGoedkoper(start: Gerecht[], vast: Set<string>, pool: Gerecht[], v: Voorkeuren, doel: number): { gerechten: Gerecht[]; prijs: number } {
  let gerechten = start;
  let prijs = kosten(overDagen(gerechten, v), v.winkel, v.personen);
  while (prijs > doel) {
    let beste: { gerechten: Gerecht[]; prijs: number } | null = null;
    for (let i = 0; i < gerechten.length; i++) {
      if (vast.has(gerechten[i].id)) continue;
      for (const g of pool) {
        if (gerechten.includes(g)) continue;
        const poging = gerechten.map((x, j) => (j === i ? g : x));
        const p = kosten(overDagen(poging, v), v.winkel, v.personen);
        if (p < prijs - 0.001 && (!beste || p < beste.prijs)) beste = { gerechten: poging, prijs: p };
      }
    }
    if (!beste) break;
    ({ gerechten, prijs } = beste);
  }
  return { gerechten, prijs };
}

/** Het laagste bedrag waarvoor deze week lukt (ongeveer). null = er zijn geen gerechten die passen. */
export function laagste(alle: Gerecht[], v: Voorkeuren): number | null {
  const pool = kandidaten(alle, v);
  const n = Math.min(aantalGerechten(v), pool.length);
  if (!n) return null;
  const los = pool.map((g) => ({ g, p: kosten([g], v.winkel, v.personen) })).sort((a, b) => a.p - b.p);
  return maakGoedkoper(los.slice(0, n).map((x) => x.g), new Set(), pool, v, 0).prijs;
}

/** Een bedrag waar ruim keuze bij is: tussen het laagste en wat een gemiddelde week kost. */
export function aanbevolen(alle: Gerecht[], v: Voorkeuren): number | null {
  const min = laagste(alle, v);
  if (min === null) return null;
  const pool = kandidaten(alle, v);
  const gemiddeld = (pool.reduce((s, g) => s + kosten([g], v.winkel, v.personen), 0) / pool.length) * aantalGerechten(v);
  return Math.ceil((min + (gemiddeld - min) * 0.45) / 5) * 5;
}

export interface Keuze {
  gerechten: Gerecht[];
  prijs: number;
  binnenBudget: boolean;
}

/**
 * Kiest gerechten die samen binnen het budget passen. `vast` blijft staan, op dezelfde plek.
 * Lukt het niet, dan krijg je het goedkoopste dat we vonden.
 */
export function vulWeek(alle: Gerecht[], v: Voorkeuren, vast: (Gerecht | null)[] = [], random: Random = Math.random): Keuze | null {
  const pool = kandidaten(alle, v);
  const n = aantalGerechten(v);
  if (!n || !pool.length) return null;
  const plek = Array.from({ length: n }, (_, i) => vast[i] ?? null);
  const vastIds = new Set(plek.flatMap((g) => (g ? [g.id] : [])));
  const vrij = pool.filter((g) => !vastIds.has(g.id));

  const start = (): Gerecht[] => {
    // Favorieten hebben meer kans, en niet te vaak hetzelfde soort vlees.
    const volgorde = schud(vrij, random).sort((a, b) => Number(b.favoriet && random() < 0.6) - Number(a.favoriet && random() < 0.6));
    const max = Math.max(1, Math.ceil(n / 3));
    const teller = new Map<string, number>();
    const eerst: Gerecht[] = [];
    const rest: Gerecht[] = [];
    for (const g of volgorde) {
      const s = g.soorten[0] ?? "";
      if (s && (teller.get(s) ?? 0) >= max) rest.push(g);
      else {
        if (s) teller.set(s, (teller.get(s) ?? 0) + 1);
        eerst.push(g);
      }
    }
    const rij = [...eerst, ...rest];
    // Te weinig gerechten? Dan mag er een terugkomen.
    return plek.map((g, i) => g ?? rij.shift() ?? pool[i % pool.length]);
  };

  let beste: Keuze | null = null;
  for (let poging = 0; poging < 4; poging++) {
    const { gerechten, prijs } = maakGoedkoper(start(), vastIds, pool, v, v.budget);
    if (prijs <= v.budget) return { gerechten, prijs, binnenBudget: true };
    if (!beste || prijs < beste.prijs) beste = { gerechten, prijs, binnenBudget: false };
  }
  return beste;
}

/** Een ander gerecht op plek i, liefst binnen het budget. null = er is niets anders. */
export function wissel(alle: Gerecht[], v: Voorkeuren, gerechten: Gerecht[], i: number, gezien: Set<string> = new Set(), random: Random = Math.random): Gerecht[] | null {
  const vrij = kandidaten(alle, v).filter((g) => !gerechten.includes(g));
  if (!vrij.length) return null;
  const opties = vrij.map((g) => {
    const poging = gerechten.map((x, j) => (j === i ? g : x));
    return { poging, nieuw: !gezien.has(g.id), prijs: kosten(overDagen(poging, v), v.winkel, v.personen) };
  });
  // Eerst iets wat je nog niet zag, maar binnen het budget blijven gaat voor.
  const past = opties.filter((o) => o.prijs <= v.budget);
  const vers = past.filter((o) => o.nieuw);
  const goed = vers.length ? vers : past;
  if (goed.length) return goed[Math.floor(random() * goed.length)].poging;
  return opties.sort((a, b) => a.prijs - b.prijs)[0].poging;
}

export function vergelijk(menu: Menu, personen: number): { winkel: WinkelId; prijs: number }[] {
  return WINKELS.map((w) => ({ winkel: w.id, prijs: kosten(menu, w.id, personen) })).sort((a, b) => a.prijs - b.prijs);
}

/**
 * Link die producten op je lijst bij Albert Heijn zet. Dit is geen officiële koppeling, dus hij kan stoppen.
 * De dubbele slash is expres: zo blijft de link op een iPhone in de browser.
 */
export function ahLink(regels: Regel[]): { url: string; mist: string[] } | null {
  const met = regels.filter((r) => r.product.ah);
  if (!met.length) return null;
  const q = met.map((r) => `p=${r.product.ah}:${r.aantal}`).join("&");
  return { url: `https://www.ah.nl/mijnlijst//add-multiple?${q}`, mist: regels.filter((r) => !r.product.ah).map((r) => r.product.naam) };
}

/** 2.5 → "2,50" */
export const euro = (n: number) => n.toFixed(2).replace(".", ",");

const VLOEIBAAR = new Set(["passata", "yoghurt", "kokosmelk", "melk", "kookroom", "zureroom"]);

/** Hoeveel er in één verpakking zit, voor op de bon. Leeg bij losse stuks. */
export function maat(hoeveel: number, id: string): string {
  const [groot, klein] = VLOEIBAAR.has(id) ? ["l", "ml"] : ["kg", "g"];
  return hoeveel >= 1000 ? `${String(+(hoeveel / 1000).toFixed(1)).replace(".", ",")} ${groot}` : `${Math.round(hoeveel)} ${klein}`;
}

export const perStuk = (p: Product) => p.toon === "bos" || p.toon === "st";

/** Wat er na deze week over is van een verpakking. null = niets noemenswaardigs, of een los stuk. */
export function over(r: Regel): string | null {
  const rest = r.aantal * r.inhoud - r.nodig;
  if (perStuk(r.product) || rest < 25 || rest / r.inhoud < 0.15) return null;
  return maat(Math.round(rest / 10) * 10, r.product.id);
}

/** De lijst als gewone tekst, om te delen of te plakken. */
export function lijstTekst(regels: Regel[], extra: string[] = []): string {
  return [
    ...regels.map((r) => `- ${r.aantal > 1 ? `${r.aantal} x ` : ""}${r.product.naam}${perStuk(r.product) ? "" : `, ${maat(r.inhoud, r.product.id)}`}`),
    ...extra.map((x) => `- ${x}`),
  ].join("\n");
}

/** Voor de boodschappenlijst: wat de recepten vragen. De lijst rekent zelf uit hoeveel pakken dat zijn. */
export function naarLijst(regels: Regel[]): { name: string; quantity: number | null; unit: string }[] {
  return regels.map((r) => {
    const stuk = r.product.maten[""];
    if (perStuk(r.product)) return { name: r.product.naam, quantity: r.aantal, unit: r.product.toon === "bos" ? "bos" : "" };
    if (r.product.id === "ei" && stuk) return { name: r.product.naam, quantity: Math.ceil(r.nodig / stuk), unit: "" };
    return { name: r.product.naam, quantity: Math.ceil(r.nodig / 5) * 5, unit: VLOEIBAAR.has(r.product.id) ? "ml" : "g" };
  });
}
