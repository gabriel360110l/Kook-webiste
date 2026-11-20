import { titleFor } from "@/lib/i18n-server";
import { ONTDEK } from "@/lib/ontdek";
import { listRecipes } from "@/lib/recipes";
import { OntdekClient, type OntdekItem } from "./OntdekClient";

export const generateMetadata = titleFor("Ontdek");

export default async function OntdekPage() {
  const own = await listRecipes().catch(() => []);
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
  return <OntdekClient items={items} />;
}
