import { fold } from "./search";

// Varianten van hetzelfde gerecht herkennen aan de naam.
// "Boerenkoolstamppot met rookworst", "Stamppot boerenkool" en "Oma's boerenkool stamppot"
// worden allemaal het gerecht "stamppot boerenkool". Pure functies, getest in __tests__/gerecht.test.ts.

// Woorden die niets zeggen over wát het gerecht is.
const STOP = new Set([
  "de", "het", "een", "en", "of", "van", "voor", "op", "in", "uit", "a", "la", "le", "the", "of", "and", "with", "style",
  "recept", "recepten", "recipe", "makkelijk", "makkelijke", "simpel", "simpele", "snel", "snelle", "lekker", "lekkere",
  "heerlijk", "heerlijke", "beste", "best", "klassiek", "klassieke", "echte", "zelfgemaakt", "zelfgemaakte", "huisgemaakte",
  "huisgemaakt", "omas", "opas", "mams", "moeders", "mijn", "onze", "ultieme", "perfecte", "super", "supersnel", "supersnelle",
  "gezond", "gezonde", "goedkoop", "goedkope", "originele", "authentieke", "traditionele", "hollandse", "nederlandse",
  "easy", "quick", "simple", "homemade", "classic", "perfect", "ultimate", "healthy", "delicious",
  "fyp", "foryou", "foryoupage", "viral", "food", "foodtok", "tiktok", "cooking", "koken", "bakken", "dinner", "diner",
  "al", "alla", "forno", "avondeten", "lunch", "ontbijt", "idee", "ideeen", "tip", "tips", "versie", "variant", "stuks", "personen",
]);

// Woorden waarna de rest een extraatje is: "Lasagne met spinazie" is een lasagne.
const CUT = new Set(["met", "with", "zonder", "en", "op", "uit", "in", "voor", "van"]);

// Zelfde gerecht, andere naam. Links een woord zoals het na het opschonen is, rechts wat het wordt.
const ALIAS: Record<string, string> = {
  snert: "erwtensoep",
  pannenkoeken: "pannenkoek",
  pannekoeken: "pannenkoek",
  pannekoek: "pannenkoek",
  pancakes: "pannenkoek",
  pancake: "pannenkoek",
  poffertje: "poffertjes",
  wafels: "wafel",
  koekjes: "koekje",
  cookies: "koekje",
  cookie: "koekje",
  bitterballen: "bitterbal",
  kroketten: "kroket",
  frikandellen: "frikandel",
  oliebol: "oliebollen",
  spaghetti: "pasta",
  penne: "pasta",
  tagliatelle: "pasta",
  macaroni: "macaroni",
  bolognaise: "bolognese",
  bolo: "bolognese",
  lasagna: "lasagne",
  brownies: "brownie",
  muffins: "muffin",
  cupcakes: "cupcake",
  "apple pie": "appeltaart",
  hachee: "hachee",
  stoofvlees: "stoofvlees",
  stamppotje: "stamppot",
  boerenkoolstamppot: "boerenkool stamppot",
  zuurkoolstamppot: "stamppot zuurkool",
  andijviestamppot: "andijvie stamppot",
  hutspotje: "hutspot",
};

// Staat dit gerecht er alleen, dan bedoelen mensen bijna altijd deze vorm.
const ALONE: Record<string, string> = {
  boerenkool: "boerenkool stamppot",
  zuurkool: "stamppot zuurkool",
  andijvie: "andijvie stamppot",
  bolognese: "bolognese pasta",
  carbonara: "carbonara pasta",
};

function clean(title: string): string {
  return fold(title)
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/['’`]/g, "")
    .replace(/#/g, " ");
}

/** De woorden die het gerecht beschrijven, in de volgorde van de titel. */
export function dishWords(title: string, alias = true): string[] {
  // TikTok- en websitetitels: "Stamppot boerenkool | snel recept" → eerste stuk met inhoud.
  const parts = clean(title).split(/\s[|:–—-]\s|\s\|\s|[|]/);
  for (const part of parts) {
    const words: string[] = [];
    for (const raw of part.split(/[^a-z0-9]+/)) {
      if (!raw || /^\d+$/.test(raw)) continue;
      if (CUT.has(raw) && words.length > 0) break;
      if (STOP.has(raw)) continue;
      words.push(raw);
    }
    if (words.length) {
      const joined = words.slice(0, 4).join(" ");
      if (!alias) return joined.split(" ");
      const aliased = joined.split(" ").map((w) => ALIAS[w] ?? w).join(" ");
      const whole = ALIAS[aliased] ?? aliased;
      return (ALONE[whole] ?? whole).split(" ").filter(Boolean);
    }
  }
  return [];
}

/** Sleutel van het gerecht: de woorden op alfabet, zodat de volgorde niet uitmaakt. */
export function dishKey(title: string): string {
  return [...new Set(dishWords(title))].sort().join("-");
}

function permutations(words: string[]): string[][] {
  if (words.length <= 1) return [words];
  return words.flatMap((w, i) => permutations([...words.slice(0, i), ...words.slice(i + 1)]).map((p) => [w, ...p]));
}

export interface DishGroup<T> {
  key: string;
  name: string;
  items: T[];
}

function niceName(titles: string[], key: string): string {
  // De meest gebruikte vorm zoals mensen hem schrijven. Bij gelijkspel: evenveel woorden als het gerecht, dan de kortste.
  const size = key.split("-").length;
  const counts = new Map<string, number>();
  for (const t of titles) {
    const n = dishWords(t, false).join(" ");
    if (n) counts.set(n, (counts.get(n) ?? 0) + 1);
  }
  const fit = (n: string) => (n.split(" ").length === size ? 0 : 1);
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1] || fit(a[0]) - fit(b[0]) || a[0].length - b[0].length)[0]?.[0] ?? titles[0] ?? "";
  return best.charAt(0).toUpperCase() + best.slice(1);
}

/**
 * Zet recepten per gerecht bij elkaar. Een samengesteld woord ("boerenkoolstamppot")
 * komt bij de losse woorden ("stamppot boerenkool") als die ook voorkomen.
 */
export function groupByDish<T>(items: T[], titleOf: (item: T) => string): DishGroup<T>[] {
  const keyed = items.map((item) => ({ item, key: dishKey(titleOf(item)) })).filter((x) => x.key);
  const keys = new Set(keyed.map((x) => x.key));
  const compound = new Map<string, string>();
  for (const k of keys) {
    const words = k.split("-");
    if (words.length < 2 || words.length > 3) continue;
    for (const p of permutations(words)) compound.set(p.join(""), k);
  }
  const groups = new Map<string, { titles: string[]; items: T[] }>();
  for (const { item, key } of keyed) {
    const k = !key.includes("-") && compound.has(key) ? compound.get(key)! : key;
    const g = groups.get(k) ?? { titles: [], items: [] };
    g.titles.push(titleOf(item));
    g.items.push(item);
    groups.set(k, g);
  }
  return [...groups.entries()].map(([key, g]) => ({ key, name: niceName(g.titles, key), items: g.items }));
}

/** Is dit een geldige gerecht-sleutel voor in een adres (/gerecht/...)? */
export function isDishKey(key: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+){0,3}$/.test(key);
}

// ── Vergelijken ────────────────────────────────────────────────────────

function ingredientWords(name: string): string[] {
  return fold(name)
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4 && !["gram", "stuks", "theelepel", "eetlepel", "snufje", "beetje", "verse", "grote", "kleine", "gesneden", "fijngesneden", "gehakte"].includes(w));
}

function sameIngredient(a: string, b: string): boolean {
  const wa = ingredientWords(a);
  const wb = ingredientWords(b);
  return wa.some((x) => wb.some((y) => x === y || (x.length >= 5 && y.length >= 5 && (x.startsWith(y) || y.startsWith(x)))));
}

/**
 * Voor elke variant: welke ingrediënten de andere varianten níet hebben.
 * Zo zie je in één oogopslag het verschil ("met spekjes", "zonder worst").
 */
export function ingredientDiff(lists: string[][]): { name: string; unique: boolean }[][] {
  return lists.map((list, i) =>
    list.map((name) => ({
      name,
      unique: lists.every((other, j) => j === i || !other.some((o) => sameIngredient(name, o))),
    })),
  );
}

/** Websitenaam voor op een linkkaartje: "https://www.24kitchen.nl/recepten/x" wordt "24kitchen.nl". */
export function sourceName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
