"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addDays, isDay } from "@/lib/week";
import { scaleIngredients, type NewItem } from "@/lib/shopping";
import { addToShopping } from "../boodschappen/actions";

const UUID = /^[0-9a-f-]{36}$/i;

export async function planRecipe(day: string, recipeId: string, servings: number | null): Promise<{ id?: string; error?: string }> {
  if (!isDay(day) || !UUID.test(recipeId)) return { error: "Ongeldige keuze." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meal_plan")
    .insert({ day, recipe_id: recipeId, servings: servings && servings > 0 ? Math.min(Math.round(servings), 100) : null })
    .select("id")
    .single();
  if (error || !data) return { error: "Toevoegen aan je weekmenu lukte niet." };
  revalidatePath("/weekmenu");
  return { id: data.id };
}

export async function unplan(id: string) {
  if (!UUID.test(id)) return;
  const supabase = await createClient();
  await supabase.from("meal_plan").delete().eq("id", id);
  revalidatePath("/weekmenu");
}

export async function setPlanServings(id: string, servings: number) {
  if (!UUID.test(id)) return;
  const supabase = await createClient();
  await supabase.from("meal_plan").update({ servings: Math.max(1, Math.min(100, Math.round(servings))) }).eq("id", id);
}

/** Zet de ingrediënten van alle recepten in deze week op de boodschappenlijst. */
export async function shopWeek(monday: string): Promise<{ added?: number; merged?: number; recipes?: number; error?: string }> {
  if (!isDay(monday)) return { error: "Ongeldige week." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meal_plan")
    .select("servings, recipes(id, title, servings, ingredients(quantity, unit, name, position))")
    .gte("day", monday)
    .lte("day", addDays(monday, 6));
  if (error) return { error: "Het weekmenu kon niet geladen worden." };
  const items: NewItem[] = [];
  for (const row of data ?? []) {
    const r = row.recipes as unknown as { id: string; title: string; servings: number | null; ingredients: { quantity: number | null; unit: string; name: string; position: number }[] } | null;
    if (!r) continue;
    const factor = r.servings && row.servings ? row.servings / r.servings : 1;
    const ings = [...r.ingredients].sort((a, b) => a.position - b.position).map((i) => ({ ...i, quantity: i.quantity === null ? null : Number(i.quantity) }));
    items.push(...scaleIngredients(ings, factor).map((i) => ({ ...i, recipe_id: r.id, recipe_title: r.title })));
  }
  if (!items.length) return { added: 0, merged: 0, recipes: 0 };
  const res = await addToShopping(items);
  return { ...res, recipes: data?.length ?? 0 };
}

/**
 * Neemt het menu van vorige week over op de dagen die deze week nog leeg zijn
 * (en nog niet voorbij). Geeft de nieuwe regels terug voor het scherm.
 */
export async function copyPreviousWeek(monday: string, today: string): Promise<{ entries?: { id: string; day: string; servings: number | null; recipes: unknown }[]; error?: string }> {
  if (!isDay(monday) || !isDay(today)) return { error: "Ongeldige week." };
  const supabase = await createClient();
  const prev = addDays(monday, -7);
  const [last, current] = await Promise.all([
    supabase.from("meal_plan").select("day, recipe_id, servings").gte("day", prev).lte("day", addDays(prev, 6)).order("created_at"),
    supabase.from("meal_plan").select("day").gte("day", monday).lte("day", addDays(monday, 6)),
  ]);
  if (last.error || current.error) return { error: "Vorige week kon niet geladen worden." };
  const taken = new Set((current.data ?? []).map((r) => r.day));
  const rows = (last.data ?? [])
    .map((r) => ({ day: addDays(r.day, 7), recipe_id: r.recipe_id, servings: r.servings }))
    .filter((r) => r.day >= today && !taken.has(r.day));
  if (!rows.length) return { entries: [] };
  const { data, error } = await supabase
    .from("meal_plan")
    .insert(rows)
    .select("id, day, servings, recipes(id, title, image_url, category, servings, prep_minutes, cook_minutes)");
  if (error) return { error: "Overnemen lukte niet." };
  revalidatePath("/weekmenu");
  return { entries: data ?? [] };
}
