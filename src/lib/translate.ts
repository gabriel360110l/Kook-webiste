import { translate as i18n, type T } from "./i18n";
import type { Ingredient } from "./types";

/** Talen die we herkennen. "other" = wel tekst, maar geen bekende taal. */
export type Lang = "nl" | "en" | "de" | "fr" | "es" | "it" | "pt" | "tr" | "id" | "other";

export const LANG_NAMES: Record<Exclude<Lang, "nl" | "other">, string> = {
  en: "het Engels",
  de: "het Duits",
  fr: "het Frans",
  es: "het Spaans",
  it: "het Italiaans",
  pt: "het Portugees",
  tr: "het Turks",
  id: "het Indonesisch",
};

// Korte, veelvoorkomende woordjes per taal. Woorden die in meerdere talen
// voorkomen (zoals "in", "de", "a") laten we weg, die zeggen niets.
const STOPWORDS: Record<Exclude<Lang, "other">, string[]> = {
  nl: ["het", "een", "en", "van", "met", "voor", "op", "aan", "bij", "tot", "je", "minuten", "laat", "snijd", "doe", "voeg", "toe", "even", "ook", "niet", "dan", "nog", "zout", "peper", "ui", "eetlepel", "theelepel", "pan", "kook", "bak", "rasp", "tot", "erbij", "ongeveer", "zijn"],
  en: ["the", "and", "with", "for", "of", "to", "add", "until", "into", "minutes", "cup", "cups", "tablespoon", "teaspoon", "tbsp", "tsp", "salt", "pepper", "onion", "stir", "cook", "bake", "heat", "over", "about", "your", "then", "is", "it", "chopped", "large", "this"],
  de: ["und", "der", "die", "das", "mit", "für", "von", "zu", "bis", "minuten", "salz", "pfeffer", "zwiebel", "dann", "ein", "eine", "nicht", "etwas", "esslöffel", "teelöffel", "backen", "auf", "ist", "kochen", "geben"],
  fr: ["le", "la", "les", "et", "avec", "pour", "du", "des", "une", "un", "minutes", "sel", "poivre", "oignon", "ajouter", "puis", "dans", "sur", "cuire", "jusqu'à", "cuillère", "est", "pas", "faire"],
  es: ["el", "los", "las", "y", "con", "para", "del", "una", "un", "minutos", "sal", "pimienta", "cebolla", "añadir", "luego", "hasta", "por", "cucharada", "es", "agregar", "cocinar", "que", "se"],
  it: ["il", "lo", "gli", "le", "e", "con", "per", "del", "della", "una", "un", "minuti", "sale", "pepe", "cipolla", "aggiungere", "poi", "fino", "cucchiaio", "è", "che", "di", "cuocere"],
  pt: ["o", "os", "as", "e", "com", "para", "do", "da", "uma", "um", "minutos", "sal", "pimenta", "cebola", "adicionar", "depois", "até", "colher", "é", "que", "não", "em"],
  tr: ["ve", "ile", "bir", "için", "dakika", "tuz", "biber", "soğan", "kaşığı", "su", "sonra", "kadar", "olarak", "yemek", "bu", "çay", "ekleyin", "pişirin"],
  id: ["dan", "yang", "dengan", "untuk", "menit", "garam", "merica", "bawang", "sendok", "masukkan", "hingga", "sampai", "lalu", "aduk", "air", "secukupnya", "ini", "goreng"],
};

const WORD_LANGS = new Map<string, Lang[]>();
for (const [lang, words] of Object.entries(STOPWORDS) as [Exclude<Lang, "other">, string[]][]) {
  for (const w of new Set(words)) WORD_LANGS.set(w, [...(WORD_LANGS.get(w) ?? []), lang]);
}

/** Raadt de taal van een stuk tekst aan de hand van veelvoorkomende woordjes. */
export function detectLanguage(text: string): Lang {
  const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
  if (words.length < 3) return "other";
  const score = new Map<Lang, number>();
  for (const w of words) {
    const langs = WORD_LANGS.get(w);
    if (!langs) continue;
    // Een woord dat in één taal hoort telt zwaarder dan een woord dat in meer talen past.
    for (const l of langs) score.set(l, (score.get(l) ?? 0) + 1 / langs.length);
  }
  const ranked = [...score].sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return "other";
  const [best, bestScore] = ranked[0];
  // Bij twijfel gaan we uit van Nederlands: liever niet vertalen dan iets kapotvertalen.
  if (best !== "nl" && (score.get("nl") ?? 0) >= bestScore * 0.8) return "nl";
  return bestScore >= 1.5 || bestScore / words.length > 0.15 ? best : "other";
}

export interface TranslatableRecipe {
  title?: string;
  description?: string;
  notes?: string;
  ingredients?: Ingredient[];
  steps?: string[];
}

/** De tekst waarop we de taal raden: liefst de stappen en ingrediënten, die zijn het langst. */
export function recipeText(r: TranslatableRecipe): string {
  return [r.title, r.description, ...(r.ingredients ?? []).map((i) => `${i.unit} ${i.name}`), ...(r.steps ?? [])].filter(Boolean).join("\n");
}

// --- Eenheden en temperaturen: die rekenen we zelf om, dat hoeft niet via een vertaaldienst.

const UNIT_MAP: Record<string, { unit: string; factor?: number }> = {
  cup: { unit: "kop" }, cups: { unit: "kop" },
  tbsp: { unit: "el" }, tablespoon: { unit: "el" }, tablespoons: { unit: "el" }, tbs: { unit: "el" },
  tsp: { unit: "tl" }, teaspoon: { unit: "tl" }, teaspoons: { unit: "tl" },
  oz: { unit: "g", factor: 28.35 }, ounce: { unit: "g", factor: 28.35 }, ounces: { unit: "g", factor: 28.35 },
  lb: { unit: "g", factor: 453.6 }, lbs: { unit: "g", factor: 453.6 }, pound: { unit: "g", factor: 453.6 }, pounds: { unit: "g", factor: 453.6 },
  pinch: { unit: "snufje" },
  clove: { unit: "teentje" }, cloves: { unit: "teentjes" },
  can: { unit: "blik" }, cans: { unit: "blik" },
  slice: { unit: "plak" }, slices: { unit: "plakken" },
  milliliter: { unit: "ml" }, milliliters: { unit: "ml" },
  gr: { unit: "g" }, gram: { unit: "g" }, grams: { unit: "g" },
};

function roundGrams(g: number) {
  if (g < 20) return Math.round(g);
  if (g < 200) return Math.round(g / 5) * 5;
  return Math.round(g / 10) * 10;
}

/** "1 lb" wordt "450 g", "2 tbsp" wordt "2 el". */
export function convertUnit(i: Ingredient): Ingredient {
  const key = i.unit.toLowerCase().replace(/\.$/, "");
  const m = UNIT_MAP[key];
  if (!m) return i;
  const quantity = m.factor && i.quantity !== null ? roundGrams(i.quantity * m.factor) : i.quantity;
  return { ...i, unit: m.unit, quantity };
}

/** Graden Fahrenheit in de tekst worden graden Celsius, afgerond op 5. */
export function fahrenheitToCelsius(text: string): string {
  return text.replace(/(\d{2,3})\s?°?\s?(?:degrees\s)?F\b/g, (all, f: string) => {
    const c = Math.round(((Number(f) - 32) * 5) / 9 / 5) * 5;
    return c > 0 ? `${c} °C` : all;
  });
}

// --- Het vertalen zelf.

/** Vertaalt een lijst teksten van `from` naar het Nederlands, in dezelfde volgorde. */
export type Translator = (texts: string[], from: Lang) => Promise<string[]>;

/**
 * Vertaalt een recept naar het Nederlands. Hoeveelheden en eenheden blijven
 * kloppen, want die sturen we niet mee naar de vertaaldienst.
 */
export async function translateRecipe<T extends TranslatableRecipe>(recipe: T, from: Lang, translate: Translator): Promise<T> {
  const ingredients = (recipe.ingredients ?? []).map(convertUnit);
  const steps = (recipe.steps ?? []).map(fahrenheitToCelsius);
  const parts: { key: string; text: string }[] = [];
  const push = (key: string, text: string | undefined) => {
    if (text && text.trim()) parts.push({ key, text });
  };
  push("title", recipe.title);
  push("description", recipe.description);
  push("notes", recipe.notes ? fahrenheitToCelsius(recipe.notes) : "");
  ingredients.forEach((i, n) => push(`ing${n}`, i.name));
  steps.forEach((s, n) => push(`step${n}`, s));
  if (!parts.length) return recipe;

  const out = await translate(
    parts.map((p) => p.text),
    from,
  );
  if (out.length !== parts.length) throw new Error("Vertaling kwam niet compleet terug.");
  const got = new Map(parts.map((p, n) => [p.key, (out[n] ?? "").trim() || p.text]));
  return {
    ...recipe,
    ...(recipe.title !== undefined && { title: got.get("title") ?? recipe.title }),
    ...(recipe.description !== undefined && { description: got.get("description") ?? recipe.description }),
    ...(recipe.notes !== undefined && { notes: got.get("notes") ?? recipe.notes }),
    ...(recipe.ingredients && { ingredients: ingredients.map((i, n) => ({ ...i, name: got.get(`ing${n}`) ?? i.name })) }),
    ...(recipe.steps && { steps: steps.map((s, n) => got.get(`step${n}`) ?? s) }),
  };
}

/** Knipt lange tekst op zinnen, zodat elk stuk onder `max` tekens blijft. */
export function splitForLimit(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) ?? [text];
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + s).length > max && cur) {
      chunks.push(cur);
      cur = "";
    }
    if (s.length > max) {
      for (let i = 0; i < s.length; i += max) chunks.push(s.slice(i, i + max));
    } else cur += s;
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/** Korte uitleg voor onder het geïmporteerde recept, of null als er niets vertaald hoefde. */
export function translationNote(t: { from: Lang | null; failed?: boolean }, tr: T = (nl, vars) => i18n("nl", nl, vars)): { text: string; failed: boolean } | null {
  if (!t.from || t.from === "nl" || t.from === "other") return null;
  const name = tr(LANG_NAMES[t.from]);
  return t.failed
    ? { text: tr("Dit recept is in {taal}. Vertalen lukte nu niet. Probeer het zo nog eens met de knop “Vertaal naar Nederlands”.", { taal: name }), failed: true }
    : { text: tr("Vertaald uit {taal}. Lees het even na, een computer vertaalt niet altijd perfect.", { taal: name }), failed: false };
}
