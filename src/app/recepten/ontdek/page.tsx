import { getT, paginaInfo } from "@/lib/i18n-server";
import { isGoedkoop, ONTDEK_PRIJS } from "@/lib/budget/prijs";
import { ONTDEK } from "@/lib/ontdek";
import { getUserOrNull, listRecipes } from "@/lib/recipes";
import { listPublicRecipes, listTopRecipes } from "@/lib/openbaar-data";
import { CommunityTabs } from "@/components/openbaar/CommunityTabs";
import { PublicRecipeCards } from "@/components/openbaar/PublicRecipeCards";
import { OntdekClient, type OntdekItem } from "./OntdekClient";

export async function generateMetadata() {
  const t = await getT();
  return paginaInfo({
    titel: t("{n} recepten uit de hele wereld — Kookboek", { n: ONTDEK.length }),
    tekst: t("Zoek op ingrediënt, tijd of dieet. Allemaal in het Nederlands, met duidelijke stappen, zonder reclame en zonder account."),
    pad: "/recepten/ontdek",
  });
}

export default async function OntdekPage({ searchParams }: { searchParams: Promise<{ tijd?: string; dieet?: string; soort?: string; prijs?: string }> }) {
  const [begin, user, community, top] = await Promise.all([searchParams, getUserOrNull(), listPublicRecipes(8), listTopRecipes(8)]);
  const own = user ? await listRecipes().catch(() => []) : [];
  // Alleen een "Best beoordeeld"-tab als er echt reviews zijn.
  const hasRated = top.some((r) => (r.reviews ?? 0) > 0);
  const saved = new Map(own.map((r) => [r.title.trim().toLowerCase(), r]));
  const items: OntdekItem[] = ONTDEK.map((r) => ({
    slug: r.slug,
    title: r.title,
    country: r.country,
    region: r.region,
    category: r.category,
    diet: r.diet,
    prep_minutes: r.prep_minutes,
    cook_minutes: r.cook_minutes,
    image: r.photo?.src ?? "",
    prijs: ONTDEK_PRIJS.get(r.slug) ?? null,
    goedkoop: isGoedkoop(ONTDEK_PRIJS.get(r.slug)),
    search: [r.title, r.country, r.description, ...r.ingredients.map((i) => i.name)].join(" "),
    saved: saved.has(r.title.toLowerCase()),
    savedId: saved.get(r.title.toLowerCase())?.id ?? null,
    favorite: saved.get(r.title.toLowerCase())?.favorite ?? false,
  }));
  return (
    <OntdekClient
      // Ander adres, dan opnieuw beginnen met die filters.
      key={`${begin.tijd}-${begin.dieet}-${begin.soort}-${begin.prijs}`}
      items={items}
      gast={!user}
      begin={begin}
      community={
        community.length > 0 ? (
          <CommunityTabs best={hasRated ? <PublicRecipeCards recipes={top} /> : null} nieuw={<PublicRecipeCards recipes={community} />} />
        ) : null
      }
    />
  );
}
