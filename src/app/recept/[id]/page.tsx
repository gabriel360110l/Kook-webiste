import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/PublicHeader";
import { RecipeView } from "@/components/RecipeView";
import { SiteFooter } from "@/components/SiteFooter";
import Link from "next/link";
import { PublicBanner } from "@/components/openbaar/PublicBanner";
import { Reviews } from "@/components/openbaar/Reviews";
import { Stars } from "@/components/openbaar/Stars";
import { getLocale, getT } from "@/lib/i18n-server";
import { getMyProfile, getPublicRecipe, getRecipeReviews } from "@/lib/openbaar-data";
import { formatRating } from "@/lib/reviews";
import { getUserOrNull } from "@/lib/recipes";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const [r, t] = await Promise.all([getPublicRecipe((await params).id), getT()]);
  if (!r) return { title: `${t("Recept niet gevonden")} — Kookboek`, robots: { index: false } };
  const description = r.description || t("Een recept van {author} op Kookboek.", { author: `@${r.author}` });
  const image = r.image_url || undefined;
  return {
    title: `${r.title} — Kookboek`,
    description,
    robots: r.author_noindex ? { index: false, follow: false } : undefined,
    openGraph: { title: r.title, description, type: "article", images: image ? [{ url: image }] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: r.title, description },
  };
}

/** Gestructureerde gegevens, zodat zoekmachines het als recept herkennen. */
function recipeJsonLd(r: NonNullable<Awaited<ReturnType<typeof getPublicRecipe>>>) {
  const iso = (m: number | null) => (m ? `PT${m}M` : undefined);
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.title,
    description: r.description || undefined,
    image: r.image_url ? [r.image_url] : undefined,
    author: { "@type": "Person", name: r.author },
    datePublished: r.published_at?.slice(0, 10),
    recipeYield: r.servings ? String(r.servings) : undefined,
    prepTime: iso(r.prep_minutes),
    cookTime: iso(r.cook_minutes),
    recipeIngredient: r.ingredients.map((i) => [i.quantity ?? "", i.unit, i.name].join(" ").replace(/\s+/g, " ").trim()),
    recipeInstructions: r.steps.map((text) => ({ "@type": "HowToStep", text })),
    aggregateRating: r.rating && r.reviews ? { "@type": "AggregateRating", ratingValue: Number(r.rating), reviewCount: r.reviews, bestRating: 5, worstRating: 1 } : undefined,
  };
}

export default async function PublicRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [recipe, user, reviews, profile, t, locale] = await Promise.all([getPublicRecipe(id), getUserOrNull(), getRecipeReviews(id), getMyProfile(), getT(), getLocale()]);
  if (!recipe) notFound();
  const count = recipe.reviews ?? 0;
  const rating = (
    <Link href="#reviews" className="no-print mt-3 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary">
      {count > 0 && recipe.rating ? (
        <>
          <Stars value={Number(recipe.rating)} />
          <span className="text-foreground tabular-nums">{formatRating(Number(recipe.rating), locale)}</span>
          <span className="sr-only">{t("van de 5 sterren")}</span>
          <span>({count === 1 ? t("1 review") : t("{n} reviews", { n: count })})</span>
        </>
      ) : (
        t("Nog geen reviews")
      )}
    </Link>
  );
  // "<" escapen zodat tekst uit een recept het script-blok niet kan afsluiten.
  const jsonLd = JSON.stringify(recipeJsonLd(recipe)).replace(/</g, "\\u003c");
  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <RecipeView
        recipe={recipe}
        shared={{
          author: recipe.author,
          authorHref: `/kok/${recipe.author}`,
          banner: <PublicBanner id={recipe.id} loggedIn={!!user} isOwner={recipe.is_owner} />,
          rating: reviews ? rating : undefined,
          after: reviews ? <Reviews recipeId={recipe.id} author={recipe.author} data={reviews} loggedIn={!!user} isAdmin={!!profile?.is_admin} /> : undefined,
        }}
      />
      <SiteFooter />
    </>
  );
}
