import { voedingPerPortie } from "./budget/gerecht";
import type { OntdekRecipe } from "./ontdek";
import { SITE_URL } from "./site";
import type { Ingredient } from "./types";

/** Pagina's die iedereen mag zien en die in Google mogen staan. Losse recepten komen er in sitemap.ts bij. */
export const OPENBARE_PADEN = ["/", "/weekmenu/vullen", "/recepten/ontdek", "/zoeken", "/over", "/voorbeeld", "/privacy", "/privacy/app", "/cookies", "/voorwaarden"];

export const volledig = (pad: string) => new URL(pad, SITE_URL).toString();

const duur = (minuten: number | null) => (minuten ? `PT${minuten}M` : undefined);

interface Basis {
  title: string;
  description: string;
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  ingredients: Ingredient[];
  steps: string[];
}

/** Wat zoekmachines van een recept willen weten (schema.org/Recipe). Alleen wat ook op de pagina staat. */
export function receptGegevens(r: Basis) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.title,
    description: r.description || undefined,
    recipeYield: r.servings ? String(r.servings) : undefined,
    prepTime: duur(r.prep_minutes),
    cookTime: duur(r.cook_minutes),
    totalTime: r.prep_minutes && r.cook_minutes ? duur(r.prep_minutes + r.cook_minutes) : undefined,
    recipeIngredient: r.ingredients.map((i) => [i.quantity === null ? "" : String(i.quantity).replace(".", ","), i.unit, i.name].join(" ").replace(/\s+/g, " ").trim()),
    recipeInstructions: r.steps.map((text) => ({ "@type": "HowToStep", text })),
  };
}

const DIEET: Partial<Record<OntdekRecipe["diet"], string>> = { vega: "https://schema.org/VegetarianDiet", vegan: "https://schema.org/VeganDiet" };

export function ontdekGegevens(r: OntdekRecipe) {
  const voeding = voedingPerPortie(r.ingredients, r.servings);
  return {
    ...receptGegevens(r),
    url: volledig(`/recepten/ontdek/${r.slug}`),
    inLanguage: "nl",
    author: { "@type": "Organization", name: "Bietje", url: SITE_URL },
    // De maker van de foto hoort erbij, ook als Google hem laat zien.
    image: r.photo
      ? [{ "@type": "ImageObject", contentUrl: volledig(r.photo.src), url: volledig(r.photo.src), creditText: r.photo.artist, creator: { "@type": "Person", name: r.photo.artist }, license: r.photo.licenseUrl || undefined, acquireLicensePage: r.photo.page }]
      : undefined,
    recipeCategory: r.category === "bakken" ? "Bakken" : "Hoofdgerecht",
    recipeCuisine: r.country,
    suitableForDiet: DIEET[r.diet],
    nutrition: voeding ? { "@type": "NutritionInformation", calories: `${voeding.kcal} kcal`, proteinContent: `${voeding.eiwit} g`, carbohydrateContent: `${voeding.koolhydraten} g`, fatContent: `${voeding.vet} g` } : undefined,
  };
}

/** Voor in een script-blok. "<" wordt vervangen, zodat tekst uit een recept het blok niet kan afsluiten. */
export const alsScript = (gegevens: unknown) => JSON.stringify(gegevens).replace(/</g, "\\u003c");
