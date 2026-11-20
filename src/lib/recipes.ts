import { createClient } from "@/lib/supabase/server";
import type { Ingredient, Recipe } from "./types";

export type FullRecipe = Recipe & { ingredients: Ingredient[]; steps: string[] };

export async function getUserOrNull() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export type ListedRecipe = Recipe & { ingredient_names: string; ingredient_list: string[]; collection_ids: string[] };

export interface FolderRow {
  id: string;
  name: string;
}

export async function listRecipes(): Promise<ListedRecipe[]> {
  const supabase = await createClient();
  const [{ data, error }, links] = await Promise.all([
    supabase.from("recipes").select("*, ingredients(name)").order("created_at", { ascending: false }),
    // Los opgehaald: als de database-update voor mappen nog niet is gedaan, werkt de lijst gewoon.
    supabase.from("collection_recipes").select("collection_id, recipe_id"),
  ]);
  if (error) throw error;
  const byRecipe = new Map<string, string[]>();
  for (const l of (links.error ? [] : links.data ?? []) as { collection_id: string; recipe_id: string }[]) {
    byRecipe.set(l.recipe_id, [...(byRecipe.get(l.recipe_id) ?? []), l.collection_id]);
  }
  return (data ?? []).map((r) => {
    const { ingredients, ...rest } = r as Recipe & { ingredients: { name: string }[] };
    return {
      ...rest,
      cooked_count: Number(rest.cooked_count) || 0,
      ingredient_names: ingredients.map((i) => i.name).join(" "),
      ingredient_list: ingredients.map((i) => i.name),
      collection_ids: byRecipe.get(rest.id) ?? [],
    };
  });
}

/** Eigen mappen, op volgorde van aanmaken. Null als de database-update nog niet is gedaan. */
export async function listFolders(): Promise<FolderRow[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("collections").select("id, name").order("created_at");
  if (error) return null;
  return (data ?? []) as FolderRow[];
}

/** In welke mappen dit recept zit. */
export async function recipeFolderIds(recipeId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("collection_recipes").select("collection_id").eq("recipe_id", recipeId);
  if (error) return [];
  return (data ?? []).map((d) => d.collection_id as string);
}

export async function getRecipe(id: string): Promise<FullRecipe | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recipes")
    .select("*, ingredients(quantity, unit, name, position), steps(text, position)")
    .eq("id", id)
    .order("position", { referencedTable: "ingredients" })
    .order("position", { referencedTable: "steps" })
    .maybeSingle();
  if (error || !data) return null;
  const r = data as Recipe & {
    ingredients: (Ingredient & { position: number })[];
    steps: { text: string; position: number }[];
  };
  return {
    ...r,
    ingredients: r.ingredients.map(({ quantity, unit, name }) => ({
      quantity: quantity === null ? null : Number(quantity),
      unit,
      name,
    })),
    steps: r.steps.map((s) => s.text),
  };
}
