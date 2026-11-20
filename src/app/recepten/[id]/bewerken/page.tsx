import { titleFor } from "@/lib/i18n-server";
import { notFound } from "next/navigation";
import { RecipeForm } from "@/components/RecipeForm";
import { getRecipe } from "@/lib/recipes";

export const generateMetadata = titleFor("Recept bewerken");

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();
  return <RecipeForm id={id} mode={recipe.source_type} initial={recipe} />;
}
