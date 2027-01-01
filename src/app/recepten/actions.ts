"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanFolderName } from "@/lib/recipe-filter";
import type { RecipeInput } from "@/lib/types";

function clean(input: RecipeInput) {
  const int = (v: unknown, max: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), max) : null;
  };
  const url = (v: string) => (/^https?:\/\//i.test(v ?? "") ? v.slice(0, 2000) : "");
  return {
    recipe: {
      title: String(input.title ?? "").trim().slice(0, 200),
      description: String(input.description ?? "").trim().slice(0, 2000),
      category: input.category === "bakken" ? "bakken" : "koken",
      servings: int(input.servings, 100),
      prep_minutes: int(input.prep_minutes, 10000),
      cook_minutes: int(input.cook_minutes, 10000),
      image_url: url(input.image_url),
      source_type: ["zelf", "link", "tiktok"].includes(input.source_type) ? input.source_type : "zelf",
      source_url: url(input.source_url),
      tiktok_author: String(input.tiktok_author ?? "").slice(0, 200),
      notes: String(input.notes ?? "").slice(0, 10000),
    },
    ingredients: (input.ingredients ?? [])
      .filter((i) => i.name?.trim() || i.quantity !== null)
      .slice(0, 200)
      .map((i, position) => ({
        position,
        quantity: typeof i.quantity === "number" && i.quantity >= 0 && i.quantity <= 1_000_000 ? i.quantity : null,
        unit: String(i.unit ?? "").slice(0, 40),
        name: String(i.name ?? "").trim().slice(0, 300),
      })),
    steps: (input.steps ?? [])
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 100)
      .map((text, position) => ({ position, text: text.slice(0, 5000) })),
  };
}

export async function saveRecipe(input: RecipeInput, id?: string): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Je bent niet ingelogd." };

  const { recipe, ingredients, steps } = clean(input);
  if (!recipe.title) return { error: "Geef je recept een naam." };

  let recipeId = id;
  if (recipeId) {
    const { error } = await supabase.from("recipes").update(recipe).eq("id", recipeId);
    if (error) return { error: "Opslaan lukte niet." };
    await supabase.from("ingredients").delete().eq("recipe_id", recipeId);
    await supabase.from("steps").delete().eq("recipe_id", recipeId);
  } else {
    const { data, error } = await supabase.from("recipes").insert(recipe).select("id").single();
    if (error || !data) return { error: "Opslaan lukte niet." };
    recipeId = data.id as string;
  }

  if (ingredients.length) {
    const { error } = await supabase.from("ingredients").insert(ingredients.map((i) => ({ ...i, recipe_id: recipeId })));
    if (error) return { error: "Ingrediënten opslaan lukte niet." };
  }
  if (steps.length) {
    const { error } = await supabase.from("steps").insert(steps.map((s) => ({ ...s, recipe_id: recipeId })));
    if (error) return { error: "Stappen opslaan lukte niet." };
  }

  revalidatePath("/recepten");
  revalidatePath(`/recepten/${recipeId}`);
  revalidateTag("zoek-index");
  return { id: recipeId };
}

export async function deleteRecipe(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) return { error: "Verwijderen lukte niet." };
  revalidatePath("/recepten");
  revalidateTag("zoek-index");
  return {};
}

export async function setFavorite(id: string, favorite: boolean): Promise<void> {
  const supabase = await createClient();
  await supabase.from("recipes").update({ favorite }).eq("id", id);
  revalidatePath("/recepten");
  revalidatePath(`/recepten/${id}`);
}

/** Maakt (of hergebruikt) een geheime deellink voor een recept. */
export async function createShareLink(id: string): Promise<{ token?: string; error?: string }> {
  const supabase = await createClient();
  const { data: current } = await supabase.from("recipes").select("share_token").eq("id", id).maybeSingle();
  if (current?.share_token) return { token: current.share_token };
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const token = Buffer.from(bytes).toString("base64url");
  const { error } = await supabase.from("recipes").update({ share_token: token }).eq("id", id);
  if (error) return { error: "Delen lukte niet. Is de database-update al gedaan?" };
  revalidatePath(`/recepten/${id}`);
  return { token };
}

export async function stopSharing(id: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("recipes").update({ share_token: null }).eq("id", id);
  revalidatePath(`/recepten/${id}`);
}

/** Zet een gedeeld recept van iemand anders in je eigen kookboek. */
export async function copySharedRecipe(token: string): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_recipe", { token });
  if (error || !data) return { error: "Dit recept is niet meer gedeeld." };
  const r = data as RecipeInput & { image_url: string };
  return saveRecipe({ ...r, notes: "", source_type: r.source_type === "tiktok" ? "tiktok" : "link", source_url: r.source_url || "" });
}

const UUID = /^[0-9a-f-]{36}$/i;
const NEEDS_DB = "Mappen werken pas na de database-update.";

/** Maakt een eigen map. */
export async function createFolder(name: string): Promise<{ id?: string; name?: string; error?: string }> {
  const clean = cleanFolderName(name);
  if (!clean) return { error: "Geef je map een naam." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("collections").insert({ name: clean }).select("id, name").single();
  if (error?.code === "23505") return { error: "Je hebt al een map met deze naam." };
  if (error || !data) return { error: error?.code === "42P01" || error?.code === "PGRST205" ? NEEDS_DB : "Map maken lukte niet." };
  revalidatePath("/recepten");
  return { id: data.id as string, name: data.name as string };
}

export async function renameFolder(id: string, name: string): Promise<{ error?: string }> {
  const clean = cleanFolderName(name);
  if (!UUID.test(id)) return { error: "Onbekende map." };
  if (!clean) return { error: "Geef je map een naam." };
  const supabase = await createClient();
  const { error } = await supabase.from("collections").update({ name: clean }).eq("id", id);
  if (error?.code === "23505") return { error: "Je hebt al een map met deze naam." };
  if (error) return { error: "Naam wijzigen lukte niet." };
  revalidatePath("/recepten");
  return {};
}

/** Verwijdert alleen de map; de recepten zelf blijven bewaard. */
export async function deleteFolder(id: string): Promise<{ error?: string }> {
  if (!UUID.test(id)) return { error: "Onbekende map." };
  const supabase = await createClient();
  const { error } = await supabase.from("collections").delete().eq("id", id);
  if (error) return { error: "Map verwijderen lukte niet." };
  revalidatePath("/recepten");
  return {};
}

/** Zet een recept in een map of haalt het eruit. */
export async function setInFolder(folderId: string, recipeId: string, inside: boolean): Promise<{ error?: string }> {
  if (!UUID.test(folderId) || !UUID.test(recipeId)) return { error: "Onbekende map." };
  const supabase = await createClient();
  const { error } = inside
    ? await supabase.from("collection_recipes").upsert({ collection_id: folderId, recipe_id: recipeId }, { onConflict: "collection_id,recipe_id", ignoreDuplicates: true })
    : await supabase.from("collection_recipes").delete().eq("collection_id", folderId).eq("recipe_id", recipeId);
  if (error) return { error: "Dat lukte niet. Probeer het nog eens." };
  revalidatePath("/recepten");
  revalidatePath(`/recepten/${recipeId}`);
  return {};
}

/** "Gemaakt" aanvinken (telt één keer op) of weer uitzetten. Nooit automatisch. */
export async function setCooked(id: string, cooked: boolean): Promise<{ count?: number; last?: string | null; error?: string }> {
  if (!UUID.test(id)) return { error: "Onbekend recept." };
  const supabase = await createClient();
  const { data: current, error: readError } = await supabase.from("recipes").select("cooked_count").eq("id", id).maybeSingle();
  if (readError || !current) return { error: readError?.code === "42703" ? "Gemaakt werkt pas na de database-update." : "Dat lukte niet." };
  const count = cooked ? Math.min((Number(current.cooked_count) || 0) + 1, 100000) : 0;
  const last = cooked ? new Date().toISOString() : null;
  const { error } = await supabase.from("recipes").update({ cooked_count: count, last_cooked_at: last }).eq("id", id);
  if (error) return { error: "Dat lukte niet." };
  revalidatePath("/recepten");
  revalidatePath(`/recepten/${id}`);
  return { count, last };
}
