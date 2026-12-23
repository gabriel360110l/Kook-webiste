import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeView, type ViewRecipe } from "@/components/RecipeView";
import { getT } from "@/lib/i18n-server";
import { getOntdek } from "@/lib/ontdek";
import { getUserOrNull } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";
import { OntdekBanner } from "./OntdekBanner";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = getOntdek((await params).slug);
  return r ? { title: `${r.title} — Kookboek`, description: r.description } : { title: "Kookboek" };
}

export default async function OntdekRecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getT();
  const r = getOntdek(slug);
  if (!r) notFound();

  // Staat hij al in je eigen kookboek? Dan laten we die link zien in plaats van nog een keer bewaren.
  const user = await getUserOrNull();
  const supabase = await createClient();
  const { data: own } = user ? await supabase.from("recipes").select("id").eq("title", r.title).limit(1).maybeSingle() : { data: null };

  const recipe: ViewRecipe = {
    id: `ontdek-${r.slug}`,
    title: r.title,
    description: r.description,
    category: r.category,
    servings: r.servings,
    prep_minutes: r.prep_minutes,
    cook_minutes: r.cook_minutes,
    image_url: r.photo?.src ?? "",
    source_type: "zelf",
    source_url: "",
    tiktok_author: "",
    notes: "",
    favorite: false,
    ingredients: r.ingredients,
    steps: r.steps,
  };
  return (
    <RecipeView
      recipe={recipe}
      hasTabBar
      shared={{ author: "Kookboek", back: { href: "/recepten/ontdek", label: user ? t("Ontdek") : t("Alle recepten") }, banner: <OntdekBanner slug={r.slug} country={r.country} savedId={own?.id ?? null} gast={!user} photo={r.photo} /> }}
    />
  );
}
