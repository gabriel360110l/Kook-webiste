import { titleFor } from "@/lib/i18n-server";
import { ONTDEK } from "@/lib/ontdek";
import { listRecipes } from "@/lib/recipes";
import { PantryClient } from "./PantryClient";

export const generateMetadata = titleFor("Wat kan ik maken?");

export default async function PantryPage() {
  const recipes = await listRecipes().catch(() => []);
  const own = new Set(recipes.map((r) => r.title.trim().toLowerCase()));
  return (
    <PantryClient
      recipes={[
        ...recipes.map((r) => ({
          id: r.id,
          href: `/recepten/${r.id}`,
          title: r.title,
          image_url: r.image_url,
          category: r.category,
          prep_minutes: r.prep_minutes,
          cook_minutes: r.cook_minutes,
          ingredients: r.ingredient_list,
        })),
        // Ook de recepten uit Ontdek, behalve die je al zelf bewaard hebt.
        ...ONTDEK.filter((r) => !own.has(r.title.toLowerCase())).map((r) => ({
          id: `ontdek-${r.slug}`,
          href: `/recepten/ontdek/${r.slug}`,
          ontdek: true,
          title: r.title,
          image_url: r.photo?.src ?? "",
          category: r.category,
          prep_minutes: r.prep_minutes,
          cook_minutes: r.cook_minutes,
          ingredients: r.ingredients.map((i) => i.name),
        })),
      ]}
    />
  );
}
