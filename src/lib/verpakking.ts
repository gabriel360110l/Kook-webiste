import { normalizeName } from "./shopping";

/**
 * Echte verpakkingen in de supermarkt. Een recept vraagt "200 g spaghetti", maar je koopt een pak van 500 g.
 * Dit zijn gangbare maten in Nederlandse supermarkten (ongeveer, per winkel kan het iets verschillen).
 */

export type Base = "g" | "ml" | "stuk";

export interface Pack {
  /** Welke ingrediënten hierbij horen. Volgorde telt: "kokosmelk" staat voor "melk". */
  match: RegExp;
  /** Naam van het product zoals het in de winkel heet. */
  product: string;
  base: Base;
  /** Maten die je kunt kopen, in gram, milliliter of stuks. */
  sizes: number[];
  /** "pak" / "pakken". */
  one: string;
  many: string;
  /** true = open gaat het snel weg, dus het restje moet je deze week opmaken. */
  fresh: boolean;
  /** Korte ideeën om het restje op te maken. */
  tip: string;
}

const PACKS: Pack[] = [
  { match: /tomatenpuree/, product: "tomatenpuree", base: "g", sizes: [70, 140], one: "blikje", many: "blikjes", fresh: true, tip: "Roer het door soep, pastasaus of chili. Of vries het in per lepel in een ijsblokjesbakje." },
  { match: /passata|tomatensaus|gezeefde tomaten/, product: "passata", base: "ml", sizes: [500, 690], one: "pak", many: "pakken", fresh: true, tip: "Maak er tomatensoep, shakshuka of een pizzasaus van. Invriezen kan ook." },
  { match: /tomatenblokjes|gepelde tomaten|tomaten uit blik|tomaten in blik/, product: "tomatenblokjes", base: "g", sizes: [400], one: "blik", many: "blikken", fresh: true, tip: "Goed voor soep, curry, chili of een snelle pastasaus." },
  { match: /kokosmelk|kokosroom/, product: "kokosmelk", base: "ml", sizes: [200, 400], one: "blik", many: "blikken", fresh: true, tip: "Lekker in curry, soep, rijstepap of een smoothie. Invriezen kan ook." },
  { match: /kookroom/, product: "kookroom", base: "ml", sizes: [125, 250], one: "pak", many: "pakken", fresh: true, tip: "Door roerei, een romige pastasaus, soep of een ovenschotel." },
  { match: /slagroom/, product: "slagroom", base: "ml", sizes: [250, 500], one: "pak", many: "pakken", fresh: true, tip: "Voor een toetje, in de koffie, door soep of in pannenkoekenbeslag." },
  { match: /cr[eè]me fra[iî]che/, product: "crème fraîche", base: "ml", sizes: [125, 200], one: "bakje", many: "bakjes", fresh: true, tip: "Lekker bij wraps, soep, gepofte aardappel of door een saus." },
  { match: /zure room/, product: "zure room", base: "ml", sizes: [125], one: "bakje", many: "bakjes", fresh: true, tip: "Lekker bij wraps, nacho's, soep of als dipsaus met kruiden." },
  { match: /mascarpone/, product: "mascarpone", base: "g", sizes: [250], one: "bakje", many: "bakjes", fresh: true, tip: "Door pastasaus, op een toetje met fruit of in een taart." },
  { match: /ricotta/, product: "ricotta", base: "g", sizes: [250], one: "bakje", many: "bakjes", fresh: true, tip: "Op toast, in pasta of lasagne, of in pannenkoeken." },
  { match: /mozzarella/, product: "mozzarella", base: "g", sizes: [125], one: "bol", many: "bollen", fresh: true, tip: "Op een pizza, tosti of in een salade met tomaat." },
  { match: /feta/, product: "feta", base: "g", sizes: [200], one: "blok", many: "blokken", fresh: true, tip: "Door een salade, over pasta, of in de oven met tomaatjes." },
  { match: /geraspte kaas|kaas geraspt|geraspte belegen|geraspte jonge/, product: "geraspte kaas", base: "g", sizes: [150, 300], one: "zak", many: "zakken", fresh: true, tip: "Over een ovenschotel, in een tosti of door een omelet. Invriezen kan ook." },
  { match: /parmezaan|parmigiano|grana padano/, product: "Parmezaanse kaas", base: "g", sizes: [100, 200], one: "stuk", many: "stukken", fresh: false, tip: "Blijft lang goed in de koelkast. Rasp het over pasta, soep of salade." },
  { match: /kwark/, product: "kwark", base: "g", sizes: [500], one: "bak", many: "bakken", fresh: true, tip: "Met fruit als ontbijt, als dip of in een cheesecake." },
  { match: /yoghurt/, product: "yoghurt", base: "ml", sizes: [500, 1000], one: "pak", many: "pakken", fresh: true, tip: "Als ontbijt met muesli, in een smoothie of als saus met knoflook." },
  { match: /karnemelk/, product: "karnemelk", base: "ml", sizes: [1000], one: "pak", many: "pakken", fresh: true, tip: "Lekker koud, in pannenkoeken of in een smoothie." },
  { match: /^(volle |halfvolle |magere )?melk$/, product: "melk", base: "ml", sizes: [1000, 1500], one: "pak", many: "pakken", fresh: true, tip: "Voor pannenkoeken, pap, een saus of gewoon bij het ontbijt." },
  { match: /^(roomboter|boter|ongezouten boter)$/, product: "roomboter", base: "g", sizes: [250], one: "pakje", many: "pakjes", fresh: false, tip: "Blijft weken goed in de koelkast. Invriezen kan ook." },
  { match: /^(ei|eieren|eitje|eitjes)$/, product: "eieren", base: "stuk", sizes: [6, 10], one: "doos", many: "dozen", fresh: false, tip: "Blijven een paar weken goed. Maak roerei, een omelet of pannenkoeken." },
  { match: /rundergehakt|half-om-half|gehakt/, product: "gehakt", base: "g", sizes: [300, 500], one: "pak", many: "pakken", fresh: true, tip: "Maak er gehaktballen of een pastasaus van, of vries het rauw in." },
  { match: /kipfilet|kippenborst|kipdij|kippendij/, product: "kipfilet", base: "g", sizes: [300, 500, 1000], one: "pak", many: "pakken", fresh: true, tip: "Bak het mee in een wrap, salade of nasi. Of vries het rauw in." },
  { match: /spekjes|spekreepjes|ontbijtspek|bacon/, product: "spekjes", base: "g", sizes: [125, 250], one: "bakje", many: "bakjes", fresh: true, tip: "Door een omelet, pasta, stamppot of soep. Invriezen kan ook." },
  { match: /^(verse )?spinazie$|^babyspinazie$/, product: "spinazie", base: "g", sizes: [200, 300], one: "zak", many: "zakken", fresh: true, tip: "Door pasta, curry, een omelet of een smoothie." },
  { match: /rucola/, product: "rucola", base: "g", sizes: [75, 125], one: "zakje", many: "zakjes", fresh: true, tip: "Op een pizza of tosti, of als salade erbij." },
  { match: /champignon/, product: "champignons", base: "g", sizes: [250, 400], one: "bakje", many: "bakjes", fresh: true, tip: "Bak ze voor op brood, in een omelet, risotto of pastasaus." },
  { match: /cherrytomaat|cherrytomaten|snoeptomaat|snoeptomaten/, product: "cherrytomaten", base: "g", sizes: [250, 500], one: "bakje", many: "bakjes", fresh: true, tip: "Lekker als snack, in een salade of geroosterd door pasta." },
  { match: /taugé|tauge/, product: "taugé", base: "g", sizes: [200, 300], one: "zak", many: "zakken", fresh: true, tip: "Bak het kort mee in een roerbakgerecht, nasi of noedels." },
  { match: /kikkererwten/, product: "kikkererwten", base: "g", sizes: [400], one: "blik", many: "blikken", fresh: true, tip: "Maak er hummus van, of rooster ze krokant in de oven." },
  { match: /kidneybonen|zwarte bonen|witte bonen|bruine bonen/, product: "bonen", base: "g", sizes: [400], one: "blik", many: "blikken", fresh: true, tip: "Door chili, soep, een salade of in een wrap." },
  { match: /linzen/, product: "linzen", base: "g", sizes: [400], one: "pak", many: "pakken", fresh: false, tip: "Gedroogd blijven ze lang goed. Lekker in soep of dahl." },
  { match: /mais|maïs/, product: "maïs", base: "g", sizes: [150, 300], one: "blikje", many: "blikjes", fresh: true, tip: "Door een salade, wrap, soep of omelet." },
  { match: /spaghetti|penne|fusilli|macaroni|tagliatelle|farfalle|rigatoni|linguine|orzo|^pasta$/, product: "pasta", base: "g", sizes: [500, 1000], one: "pak", many: "pakken", fresh: false, tip: "Blijft lang goed in de kast." },
  { match: /lasagnebladen|lasagne ?vellen/, product: "lasagnebladen", base: "g", sizes: [250, 500], one: "pak", many: "pakken", fresh: false, tip: "Blijft lang goed in de kast." },
  { match: /noedels|mie\b|mienestjes/, product: "noedels", base: "g", sizes: [250, 500], one: "pak", many: "pakken", fresh: false, tip: "Blijft lang goed in de kast." },
  { match: /rijst/, product: "rijst", base: "g", sizes: [400, 1000], one: "pak", many: "pakken", fresh: false, tip: "Blijft lang goed in de kast." },
  { match: /couscous/, product: "couscous", base: "g", sizes: [500], one: "pak", many: "pakken", fresh: false, tip: "Blijft lang goed in de kast." },
  { match: /tortilla|wraps?\b/, product: "wraps", base: "stuk", sizes: [6, 8], one: "pak", many: "pakken", fresh: false, tip: "Blijven een week goed, of vries ze in. Maak er een tosti-wrap of quesadilla van." },
];

const WEIGHT: Record<string, number> = { g: 1, gr: 1, gram: 1, grammen: 1, kg: 1000, kilo: 1000 };
const VOLUME: Record<string, number> = { ml: 1, milliliter: 1, milliliters: 1, cl: 10, dl: 100, l: 1000, liter: 1000 };
// Lepels: ongeveer even zwaar als water, goed genoeg om een verpakking te kiezen.
const SPOON: Record<string, number> = { el: 15, eetlepel: 15, eetlepels: 15, tbsp: 15, tl: 5, theelepel: 5, theelepels: 5, tsp: 5 };
const COUNT = new Set(["", "stuk", "stuks", "stuk(s)"]);
export const PACK_UNITS = /^(blik|blikje|blikjes|blikken|pak|pakje|pakjes|pakken|zak|zakje|zakjes|bakje|bakjes|doos|fles|pot|potje|bol|bollen)$/;

export function findPack(name: string): Pack | null {
  const n = normalizeName(name);
  if (!n) return null;
  return PACKS.find((p) => p.match.test(n)) ?? null;
}

/** Zet een hoeveelheid om naar de maat van de verpakking (gram, ml of stuks). null = weet ik niet. */
export function toBase(quantity: number, unit: string, base: Base): number | null {
  const u = unit.trim().toLowerCase().replace(/\.$/, "");
  if (base === "stuk") return COUNT.has(u) ? quantity : null;
  if (u in WEIGHT) return quantity * WEIGHT[u];
  if (u in VOLUME) return quantity * VOLUME[u];
  if (u in SPOON) return quantity * SPOON[u];
  return null;
}

export interface PackPlan {
  product: string;
  /** Aantal verpakkingen. */
  count: number;
  /** Maat van één verpakking. */
  size: number;
  base: Base;
  /** "pak" of "pakken", al passend bij het aantal. */
  word: string;
  /** Wat er overblijft, in de maat van de verpakking. 0 = niks (of weet ik niet). */
  leftover: number;
  fresh: boolean;
  tip: string;
}

/**
 * Welke verpakking koop je? Kiest de maat met het minste restje (en bij gelijk: de minste pakken).
 * Staat er al "1 blik" in het recept, of weten we de maat niet, dan geeft het null.
 * Zonder hoeveelheid ("tomatenpuree") raden we de kleinste verpakking aan.
 */
export function planPack(name: string, quantity: number | null, unit: string): PackPlan | null {
  const pack = findPack(name);
  if (!pack) return null;
  const u = unit.trim().toLowerCase();
  if (PACK_UNITS.test(u)) return null;
  const sizes = [...pack.sizes].sort((a, b) => a - b);
  const make = (count: number, size: number, leftover: number): PackPlan => ({
    product: pack.product,
    count,
    size,
    base: pack.base,
    word: count === 1 ? pack.one : pack.many,
    leftover,
    fresh: pack.fresh,
    tip: pack.tip,
  });

  if (quantity === null || quantity <= 0) return COUNT.has(u) ? make(1, sizes[0], 0) : null;
  const need = toBase(quantity, unit, pack.base);
  if (need === null) return null;

  let best: { count: number; size: number; waste: number } | null = null;
  for (const size of sizes) {
    const count = Math.max(1, Math.ceil(need / size - 1e-9));
    const waste = count * size - need;
    if (!best || waste < best.waste - 1e-9 || (Math.abs(waste - best.waste) < 1e-9 && count < best.count)) best = { count, size, waste };
  }
  if (!best || best.count > 20) return null;
  // Kleine restjes (minder dan 5% of een paar gram) tellen we niet.
  const small = pack.base === "stuk" ? 1 : Math.max(5, best.size * best.count * 0.05);
  const leftover = best.waste < small ? 0 : roundNice(best.waste, pack.base);
  return make(best.count, best.size, leftover);
}

function roundNice(value: number, base: Base): number {
  if (base === "stuk") return Math.round(value);
  if (value >= 100) return Math.round(value / 10) * 10;
  return Math.round(value / 5) * 5;
}

/** 500 → "500 g", 1000 → "1 kg", 1500 ml → "1,5 liter", 6 stuk → "6 stuks". */
export function formatAmount(value: number, base: Base, words: (nl: string) => string = (w) => w): string {
  const num = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
  if (base === "stuk") return `${value} ${words(value === 1 ? "stuk" : "stuks")}`;
  if (value >= 1000) return `${num(value / 1000)} ${base === "g" ? "kg" : words("liter")}`;
  return `${num(value)} ${base}`;
}

export interface Leftover {
  product: string;
  amount: number;
  base: Base;
  fresh: boolean;
  tip: string;
}

/** Alles wat na het koken overblijft, samengevoegd per product. Eerst wat snel op moet. */
export function leftovers(items: { name: string; quantity: number | null; unit: string }[]): Leftover[] {
  const byProduct = new Map<string, { plan: PackPlan; total: number }>();
  for (const item of items) {
    const plan = planPack(item.name, item.quantity, item.unit);
    if (!plan || plan.leftover <= 0) continue;
    const hit = byProduct.get(plan.product);
    if (hit) hit.total += plan.leftover;
    else byProduct.set(plan.product, { plan, total: plan.leftover });
  }
  return sortLeftovers([...byProduct.values()].map(({ plan, total }) => ({ product: plan.product, amount: total, base: plan.base, fresh: plan.fresh, tip: plan.tip })));
}

export const sortLeftovers = (list: Leftover[]) => list.sort((a, b) => Number(b.fresh) - Number(a.fresh) || a.product.localeCompare(b.product, "nl"));
