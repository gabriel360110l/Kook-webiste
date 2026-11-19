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

export async function listRecipes(): Promise<(Recipe & { ingredient_names: string; ingredient_list: string[] })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recipes")
    .select("*, ingredients(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => {
    const { ingredients, ...rest } = r as Recipe & { ingredients: { name: string }[] };
    return { ...rest, ingredient_names: ingredients.map((i) => i.name).join(" "), ingredient_list: ingredients.map((i) => i.name) };
  });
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
