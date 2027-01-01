import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { openbareFoto } from "./vertrouwd";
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
  /** Gemiddeld aantal sterren (null zonder reviews; ontbreekt zolang de database-update er niet is). */
  rating?: number | null;
  reviews?: number;
  /** Hoeveel reviewers zeggen dat ze het gemaakt hebben. */
  made?: number;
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

const metFoto = <R extends PublicRecipeCard>(r: R): R => ({ ...r, image_url: openbareFoto(r.image_url) });

const UUID = /^[0-9a-f-]{36}$/i;

export const getPublicRecipe = cache(async (id: string): Promise<PublicRecipe | null> => {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_recipe", { rid: id });
  if (error || !data) return null;
  const r = data as PublicRecipe;
  return {
    ...metFoto(r),
    ingredients: (r.ingredients ?? []).map((i) => ({ ...i, quantity: i.quantity === null ? null : Number(i.quantity) })),
    steps: r.steps ?? [],
  };
});

export const getPublicProfile = cache(async (username: string): Promise<PublicProfile | null> => {
  if (!/^[a-z0-9_]{3,24}$/i.test(username)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_profile", { uname: username.toLowerCase() });
  if (error || !data) return null;
  const p = data as PublicProfile;
  return { ...p, recipes: (p.recipes ?? []).map(metFoto) };
});

export async function listPublicRecipes(limit = 24): Promise<PublicRecipeCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_public_recipes", { lim: limit });
  if (error || !data) return [];
  return (data as PublicRecipeCard[]).map(metFoto);
}

export async function listTopRecipes(limit = 24): Promise<PublicRecipeCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_top_recipes", { lim: limit });
  if (error || !data) return [];
  return (data as PublicRecipeCard[]).map(metFoto);
}

export interface Review {
  id: string;
  author: string;
  stars: number;
  body: string;
  made_it: boolean;
  created_at: string;
  updated_at: string;
  reply: string;
  reply_at: string | null;
  is_mine: boolean;
}

export interface RecipeReviews {
  reviews: Review[];
  mine: { stars: number; body: string; made_it: boolean; hidden: boolean; hidden_reason: string } | null;
  can_reply: boolean;
  /** Null als je een review mag schrijven, anders de reden (zie REVIEW_BLOCKED). */
  blocked: string | null;
}

/** Reviews bij een openbaar recept. Null zolang de database-update er niet is. */
export const getRecipeReviews = cache(async (id: string): Promise<RecipeReviews | null> => {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_recipe_reviews", { rid: id });
  if (error || !data) return null;
  const r = data as RecipeReviews;
  return { ...r, reviews: r.reviews ?? [] };
});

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
