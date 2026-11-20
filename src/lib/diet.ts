import { fold } from "./search";

/** Wat er (waarschijnlijk) in een recept zit, afgeleid uit de ingrediënten. */
export interface DietFlags {
  meat: boolean;
  fish: boolean;
  dairy: boolean;
  egg: boolean;
}

// Woorddelen die ergens in een woord mogen staan ("runder" in "rundergehakt").
const MEAT_PARTS = [
  "vlees", "gehakt", "kip", "rund", "varken", "spek", "bacon", "worst", "salami", "chorizo", "pancetta",
  "prosciutto", "serrano", "schnitzel", "biefstuk", "entrecote", "ossenhaas", "ossenstaart", "kalkoen", "kalf",
  "gyros", "shoarma", "shawarma", "doner", "kebab", "konijn", "fazant", "kwartel", "parelhoen", "kotelet",
  "karbonade", "fricandeau", "rollade", "tartaar", "carpaccio", "pastrami", "bresaola", "chipolata", "merguez",
  "frikandel", "sukade", "sucade", "riblap", "spareribs", "reuzel", "gelatine",
  "chicken", "beef", "pork", "sausage", "steak", "mince", "turkey", "veal", "pepperoni", "meat", "lard",
];
// Korte woorden die alleen aan het begin of eind van een woord tellen ("ham" wel in "parmaham", niet in "champignon").
const MEAT_EDGES = ["ham", "lam", "lams", "lamb", "eend", "gans", "hert", "lever", "duck", "ribs"];

const FISH_PARTS = [
  "vis", "zalm", "tonijn", "kabeljauw", "garnaal", "garnalen", "mossel", "ansjovis", "haring", "makreel", "forel",
  "sardine", "sardien", "kreeft", "krab", "oester", "scampi", "calamar", "octopus", "pangasius", "tilapia",
  "zeebaars", "dorade", "zeeduivel", "jakobsschelp", "surimi", "kibbeling", "lekkerbek", "heilbot", "schelvis",
  "worcester",
  "fish", "salmon", "tuna", "shrimp", "prawn", "anchov", "lobster", "mussel", "clam", "squid", "oyster",
  "scallop", "sardine",
];
const FISH_EDGES = ["tong", "schol", "heek", "cod", "crab"];

const DAIRY_PARTS = [
  "melk", "boter", "kaas", "room", "yoghurt", "yogurt", "kwark", "creme", "mascarpone", "ricotta", "mozzarella",
  "parmezaan", "parmigiano", "pecorino", "feta", "halloumi", "burrata", "gorgonzola", "camembert", "cheddar",
  "gouda", "ghee", "karnemelk", "milk", "butter", "cheese", "cream", "parmesan",
];
const DAIRY_EDGES = ["brie", "skyr"];

const EGG_WORDS = ["ei", "eieren", "eitje", "eitjes", "egg", "eggs", "yolk", "mayo", "mayonaise", "mayonnaise"];
const EGG_PARTS = ["eidooier", "eigeel", "eiwit", "kippenei", "eieren", "dooier", "meringue"];

// Woorden die betekenen dat iets juist plantaardig is ("vegetarisch gehakt", "kokosmelk", "pindakaas").
const PLANT_MARKERS = ["vega", "vegetar", "veggie", "plantaardig", "vervanger", "beyond", "plant-based", "plantbased"];
const PLANT_DAIRY = ["kokos", "haver", "amandel", "soja", "rijstmelk", "cashew", "noten", "pinda", "cacao", "hazelno", "sesam", "oat", "almond", "coconut", "soy", "peanut", "nut"];
// Woorden die op vlees lijken maar het niet zijn.
const NOT_MEAT = ["vleestoma", "kippenei", "hertshoorn", "graham", "spekkoek", "hamburgerbrood", "hotdogbrood"];

function words(text: string) {
  return fold(text).split(/[^a-z]+/).filter(Boolean);
}

function hasPart(ws: string[], parts: string[], edges: string[] = []) {
  return ws.some((w) => parts.some((p) => w.includes(p)) || edges.some((e) => w === e || w.startsWith(e) || w.endsWith(e)));
}

/** Kijkt per ingrediënt (en de titel) of er vlees, vis, zuivel of ei in zit. */
export function dietFlags(texts: string[]): DietFlags {
  const flags: DietFlags = { meat: false, fish: false, dairy: false, egg: false };
  for (const text of texts) {
    const ws = words(text);
    if (!ws.length) continue;
    const plant = ws.some((w) => PLANT_MARKERS.some((m) => w.includes(m)));
    if (plant) continue;
    const meatWords = ws.filter((w) => !NOT_MEAT.some((n) => w.includes(n)));
    if (!flags.meat && hasPart(meatWords, MEAT_PARTS, MEAT_EDGES)) flags.meat = true;
    if (!flags.fish && hasPart(ws, FISH_PARTS, FISH_EDGES)) flags.fish = true;
    const plantDairy = ws.some((w) => PLANT_DAIRY.some((m) => w.includes(m)));
    if (!flags.dairy && !plantDairy && hasPart(ws, DAIRY_PARTS, DAIRY_EDGES)) flags.dairy = true;
    if (!flags.egg && ws.some((w) => EGG_WORDS.includes(w) || EGG_PARTS.some((p) => w.includes(p)))) flags.egg = true;
  }
  return flags;
}

export type DietKey = keyof DietFlags;

export const DIET_FILTERS: { key: DietKey; label: string }[] = [
  { key: "meat", label: "Geen vlees" },
  { key: "fish", label: "Geen vis" },
  { key: "dairy", label: "Geen zuivel" },
  { key: "egg", label: "Geen ei" },
];

/** Korte naam voor wat er overblijft, bijvoorbeeld "Vegetarisch" bij geen vlees en geen vis. */
export function dietLabel(off: Set<DietKey>): string | null {
  if (off.has("meat") && off.has("fish") && off.has("dairy") && off.has("egg")) return "Vegan";
  if (off.has("meat") && off.has("fish")) return "Vegetarisch";
  return null;
}
