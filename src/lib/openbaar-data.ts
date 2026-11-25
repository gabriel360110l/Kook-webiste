import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Category, Ingredient } from "./types";

/** Een openbaar recept in een lijst (zonder ingrediënten en stappen). */
export interface PublicRecipeCard {
  id: string;
  title: string;
  description: string;
  category: Category;
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  image_url: string;
  published_at: string;
  author: string;
  author_noindex: boolean;
}

export interface PublicRecipe extends PublicRecipeCard {
  source_type: "zelf";
  source_url: string;
  tiktok_author: string;
  notes: string;
  favorite: boolean;
  is_owner: boolean;
  ingredients: Ingredient[];
  steps: string[];
}

export interface PublicProfile {
  id: string;
  username: string;
  bio: string;
  since: string;
  noindex: boolean;
  is_me: boolean;
  recipes: PublicRecipeCard[];
}

/** Je eigen profiel, met de velden voor openbaar maken. Null als de database-update nog niet is gedaan. */
export interface MyProfile {
  username: string | null;
  bio: string;
  hide_from_search: boolean;
  public_terms_at: string | null;
  is_admin: boolean;
  blocked_at: string | null;
  blocked_reason: string;
  /** Bewaarde links anoniem in Zoeken (undefined zolang de database-update er niet is). */
  share_links?: boolean;
}

const UUID = /^[0-9a-f-]{36}$/i;

export const getPublicRecipe = cache(async (id: string): Promise<PublicRecipe | null> => {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_recipe", { rid: id });
  if (error || !data) return null;
  const r = data as PublicRecipe;
  return {
    ...r,
    ingredients: (r.ingredients ?? []).map((i) => ({ ...i, quantity: i.quantity === null ? null : Number(i.quantity) })),
    steps: r.steps ?? [],
  };
});

export const getPublicProfile = cache(async (username: string): Promise<PublicProfile | null> => {
  if (!/^[a-z0-9_]{3,24}$/i.test(username)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_profile", { uname: username.toLowerCase() });
  if (error || !data) return null;
  return data as PublicProfile;
});

export async function listPublicRecipes(limit = 24): Promise<PublicRecipeCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_public_recipes", { lim: limit });
  if (error || !data) return [];
  return data as PublicRecipeCard[];
}

export const getMyProfile = cache(async (): Promise<MyProfile | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("username, bio, hide_from_search, public_terms_at, is_admin, blocked_at, blocked_reason")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !data) return null;
  // Los opgehaald: werkt ook als de update voor Zoeken nog niet is gedaan.
  const links = await supabase.from("profiles").select("share_links").eq("id", user.id).maybeSingle();
  return { ...(data as MyProfile), share_links: links.error ? undefined : Boolean(links.data?.share_links) };
});
