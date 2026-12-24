import { parseIngredientLine } from "./recipe-parser";
import type { Category, Ingredient } from "./types";
import { AZIE } from "./ontdek/azie";
import { MIDDEN_OOSTEN } from "./ontdek/midden-oosten";
import { EUROPA } from "./ontdek/europa";
import { AMERIKA } from "./ontdek/amerika";
import { DOORDEWEEKS } from "./ontdek/doordeweeks";
import { FOTOS } from "./ontdek/fotos";

/**
 * "Ontdek": een vaste verzameling recepten uit de hele wereld, voor iedereen.
 * Zelf geschreven voor Kookboek (geen kopie van een andere site), dus vrij te gebruiken.
 * Ze staan in de code en niet in de database: iedereen ziet ze, en wie er een
 * wil aanpassen bewaart hem eerst in zijn eigen recepten.
 */

export type Region = "azie" | "midden-oosten" | "europa" | "amerika";
export type Diet = "vlees" | "vis" | "vega" | "vegan";

export const REGIONS: { id: Region; label: string }[] = [
  { id: "azie", label: "Azië" },
  { id: "midden-oosten", label: "Midden-Oosten" },
  { id: "europa", label: "Europa" },
  { id: "amerika", label: "Amerika" },
];

export const DIETS: Record<Diet, string> = { vlees: "Vlees", vis: "Vis", vega: "Vegetarisch", vegan: "Veganistisch" };

export interface OntdekRecipe {
  slug: string;
  title: string;
  country: string;
  region: Region;
  category: Category;
  diet: Diet;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  description: string;
  ingredients: Ingredient[];
  steps: string[];
  /** Foto van Wikimedia Commons met vrije licentie, of null. */
  photo: OntdekPhoto | null;
}

export interface OntdekPhoto {
  src: string;
  artist: string;
  license: string;
  licenseUrl: string;
  /** Pagina van de foto op Wikimedia Commons. */
  page: string;
}

const DIET_SET = new Set<string>(["vlees", "vis", "vega", "vegan"]);

/**
 * Leest recepten uit een simpel tekstformaat:
 *
 *   === slug | Titel | Land | koken | vega | 4 | 15 | 30
 *   Korte beschrijving.
 *   - 200 g rijst
 *   1. Eerste stap.
 */
export function parseOntdek(source: string, region: Region): OntdekRecipe[] {
  const out: OntdekRecipe[] = [];
  let cur: OntdekRecipe | null = null;
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("===")) {
      const [slug, title, country, category, diet, servings, prep, cook] = line.replace(/^===\s*/, "").split("|").map((s) => s.trim());
      if (!slug || !/^[a-z0-9-]+$/.test(slug) || !title || !country) throw new Error(`Ontdek: kapotte kop "${line}"`);
      if (category !== "koken" && category !== "bakken") throw new Error(`Ontdek: soort "${category}" bij ${slug}`);
      if (!DIET_SET.has(diet)) throw new Error(`Ontdek: dieet "${diet}" bij ${slug}`);
      const num = (v: string) => (v && Number(v) > 0 ? Number(v) : null);
      cur = { slug, title, country, region, category, diet: diet as Diet, servings: num(servings) ?? 4, prep_minutes: num(prep), cook_minutes: num(cook), description: "", ingredients: [], steps: [], photo: null };
      out.push(cur);
    } else if (!cur) {
      throw new Error(`Ontdek: tekst voor de eerste kop: "${line}"`);
    } else if (line.startsWith("- ")) {
      cur.ingredients.push(parseIngredientLine(line.slice(2)));
    } else if (/^\d+\.\s/.test(line)) {
      cur.steps.push(line.replace(/^\d+\.\s+/, ""));
    } else {
      cur.description = cur.description ? `${cur.description} ${line}` : line;
    }
  }
  return out;
}

export const ONTDEK: OntdekRecipe[] = [
  ...parseOntdek(AZIE + DOORDEWEEKS.azie, "azie"),
  ...parseOntdek(MIDDEN_OOSTEN + DOORDEWEEKS["midden-oosten"], "midden-oosten"),
  ...parseOntdek(EUROPA + DOORDEWEEKS.europa, "europa"),
  ...parseOntdek(AMERIKA + DOORDEWEEKS.amerika, "amerika"),
].map((r) => {
  const f = FOTOS[r.slug];
  return f ? { ...r, photo: { src: `/ontdek-foto/${r.slug}`, artist: f.artist, license: f.license, licenseUrl: f.licenseUrl, page: f.page } } : r;
});

export function getOntdek(slug: string): OntdekRecipe | undefined {
  return ONTDEK.find((r) => r.slug === slug);
}

export function regionLabel(r: Region): string {
  return REGIONS.find((x) => x.id === r)?.label ?? r;
}

export interface OntdekFilter {
  region?: Region | null;
  /** "zonder-vlees" laat vis, vega en vegan zien; "vega" alleen vega en vegan. */
  diet?: "zonder-vlees" | "vega" | "vegan" | null;
  category?: Category | null;
  query?: string;
}

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function filterOntdek(list: OntdekRecipe[], f: OntdekFilter): OntdekRecipe[] {
  const words = fold(f.query ?? "").split(/\s+/).filter(Boolean);
  return list.filter((r) => {
    if (f.region && r.region !== f.region) return false;
    if (f.category && r.category !== f.category) return false;
    if (f.diet === "zonder-vlees" && r.diet === "vlees") return false;
    if (f.diet === "vega" && r.diet !== "vega" && r.diet !== "vegan") return false;
    if (f.diet === "vegan" && r.diet !== "vegan") return false;
    if (!words.length) return true;
    const hay = fold([r.title, r.country, r.description, ...r.ingredients.map((i) => i.name)].join(" "));
    return words.every((w) => hay.includes(w));
  });
}
