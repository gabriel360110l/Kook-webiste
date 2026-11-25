import { notFound } from "next/navigation";
import { getMyProfile } from "@/lib/openbaar-data";
import { getRecipe, listFolders, recipeFolderIds } from "@/lib/recipes";
import { RecipeClient } from "./RecipeClient";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const recipe = await getRecipe((await params).id);
  return { title: recipe ? `${recipe.title} — Kookboek` : "Recept — Kookboek" };
}

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [recipe, folders, inFolders, profile] = await Promise.all([getRecipe(id), listFolders(), recipeFolderIds(id), getMyProfile()]);
  if (!recipe) notFound();
  return (
    <RecipeClient
      recipe={recipe}
      folders={folders}
      inFolders={inFolders}
      publish={{
        recipeId: recipe.id,
        isPublic: !!recipe.is_public,
        hiddenReason: recipe.hidden_at ? recipe.hidden_reason || "" : null,
        sourceType: recipe.source_type,
        username: profile?.username ?? null,
        blocked: !!profile?.blocked_at,
        // Zonder de database-update bestaat de kolom niet: dan geen knop tonen.
        available: profile !== null && recipe.is_public !== undefined,
      }}
    />
  );
}
