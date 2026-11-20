import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PublicHeader } from "@/components/PublicHeader";
import { RecipeView, type ViewRecipe } from "@/components/RecipeView";
import { SiteFooter } from "@/components/SiteFooter";
import { getUserOrNull } from "@/lib/recipes";
import { getT } from "@/lib/i18n-server";
import { createClient } from "@/lib/supabase/server";
import { SharedBanner } from "./SharedBanner";

type Shared = ViewRecipe & { author: string };

const getShared = cache(async (token: string): Promise<Shared | null> => {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_recipe", { token });
  if (error || !data) return null;
  const r = data as Shared;
  return { ...r, ingredients: (r.ingredients ?? []).map((i) => ({ ...i, quantity: i.quantity === null ? null : Number(i.quantity) })), steps: r.steps ?? [] };
});

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const [r, t] = await Promise.all([getShared((await params).token), getT()]);
  if (!r) return { title: `${t("Recept niet gevonden")} — Kookboek`, robots: { index: false } };
  const description = r.description || t("Een recept van {author}, gedeeld via Kookboek.", { author: r.author });
  const image = r.image_url && /^https?:\/\//.test(r.image_url) ? r.image_url : r.image_url || undefined;
  return {
    title: `${r.title} — Kookboek`,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: r.title, description, type: "article", images: image ? [{ url: image }] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: r.title, description },
  };
}

export default async function SharedRecipePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [recipe, user] = await Promise.all([getShared(token), getUserOrNull()]);
  if (!recipe) notFound();
  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <RecipeView recipe={recipe} shared={{ author: recipe.author, banner: <SharedBanner token={token} loggedIn={!!user} author={recipe.author} /> }} />
      <SiteFooter />
    </>
  );
}
