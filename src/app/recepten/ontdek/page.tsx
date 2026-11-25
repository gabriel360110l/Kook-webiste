import { titleFor } from "@/lib/i18n-server";
import { ONTDEK } from "@/lib/ontdek";
import { listRecipes } from "@/lib/recipes";
import { getT } from "@/lib/i18n-server";
import { listPublicRecipes } from "@/lib/openbaar-data";
import { PublicRecipeCards } from "@/components/openbaar/PublicRecipeCards";
import { OntdekClient, type OntdekItem } from "./OntdekClient";

export const generateMetadata = titleFor("Ontdek");

export default async function OntdekPage() {
  const [own, community, t] = await Promise.all([listRecipes().catch(() => []), listPublicRecipes(8), getT()]);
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
    search: [r.title, r.country, r.description, ...r.ingredients.map((i) => i.name)].join(" "),
    saved: saved.has(r.title.toLowerCase()),
    savedId: saved.get(r.title.toLowerCase())?.id ?? null,
    favorite: saved.get(r.title.toLowerCase())?.favorite ?? false,
  }));
  return (
    <OntdekClient
      items={items}
      community={
        community.length > 0 ? (
          <section aria-labelledby="koks-kop" className="mt-10 border-t-2 border-foreground pt-5">
            <h2 id="koks-kop" className="font-serif text-2xl font-semibold">{t("Nieuw van andere koks")}</h2>
            <p className="mt-1 max-w-xl text-muted-foreground">{t("Recepten die mensen zelf hebben geschreven en openbaar hebben gemaakt.")}</p>
            <div className="mt-5"><PublicRecipeCards recipes={community} /></div>
          </section>
        ) : null
      }
    />
  );
}
