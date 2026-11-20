import { notFound } from "next/navigation";
import { getRecipe, listFolders, recipeFolderIds } from "@/lib/recipes";
import { RecipeClient } from "./RecipeClient";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const recipe = await getRecipe((await params).id);
  return { title: recipe ? `${recipe.title} — Kookboek` : "Recept — Kookboek" };
}

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [recipe, folders, inFolders] = await Promise.all([getRecipe(id), listFolders(), recipeFolderIds(id)]);
  if (!recipe) notFound();
  return <RecipeClient recipe={recipe} folders={folders} inFolders={inFolders} />;
}
