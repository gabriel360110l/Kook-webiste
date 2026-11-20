"use server";

import { headers } from "next/headers";
import { getOntdek } from "@/lib/ontdek";
import { saveRecipe } from "../actions";

/** Zet een Ontdek-recept in je eigen kookboek, zodat je het kunt aanpassen en plannen. */
export async function saveOntdekRecipe(slug: string): Promise<{ id?: string; error?: string }> {
  const r = getOntdek(slug);
  if (!r) return { error: "Dit recept bestaat niet meer." };
  const host = (await headers()).get("host") ?? "";
  const image = r.photo && /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `${host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https"}://${host}${r.photo.src}` : "";
  const credit = r.photo ? `\nFoto: ${r.photo.artist || "Wikimedia Commons"}, ${r.photo.license}, via Wikimedia Commons (${r.photo.page}).` : "";
  return saveRecipe({
    title: r.title,
    description: r.description,
    category: r.category,
    servings: r.servings,
    prep_minutes: r.prep_minutes,
    cook_minutes: r.cook_minutes,
    image_url: image,
    source_type: "zelf",
    source_url: "",
    tiktok_author: "",
    notes: `Uit Ontdek: ${r.country}.${credit}`,
    ingredients: r.ingredients,
    steps: r.steps,
  });
}
