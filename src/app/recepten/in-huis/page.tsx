import { listRecipes } from "@/lib/recipes";
import { PantryClient } from "./PantryClient";

export const metadata = { title: "Wat kan ik maken? — Kookboek" };

export default async function PantryPage() {
  const recipes = await listRecipes().catch(() => []);
  return (
    <PantryClient
      recipes={recipes.map((r) => ({
        id: r.id,
        title: r.title,
        image_url: r.image_url,
        category: r.category,
        prep_minutes: r.prep_minutes,
        cook_minutes: r.cook_minutes,
        ingredients: r.ingredient_list,
      }))}
    />
  );
}
