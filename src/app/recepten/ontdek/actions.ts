"use server";

import { getOntdek } from "@/lib/ontdek";
import { saveRecipe } from "../actions";

/** Zet een Ontdek-recept in je eigen kookboek, zodat je het kunt aanpassen en plannen. */
export async function saveOntdekRecipe(slug: string): Promise<{ id?: string; error?: string }> {
  const r = getOntdek(slug);
  if (!r) return { error: "Dit recept bestaat niet meer." };
  return saveRecipe({
    title: r.title,
    description: r.description,
    category: r.category,
    servings: r.servings,
    prep_minutes: r.prep_minutes,
    cook_minutes: r.cook_minutes,
    image_url: "",
    source_type: "zelf",
    source_url: "",
    tiktok_author: "",
    notes: `Uit Ontdek: ${r.country}.`,
    ingredients: r.ingredients,
    steps: r.steps,
  });
}
