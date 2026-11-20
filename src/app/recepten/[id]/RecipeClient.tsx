"use client";

import { useRouter } from "next/navigation";
import { RecipeView, type ViewRecipe } from "@/components/RecipeView";
import { scaleIngredients } from "@/lib/shopping";
import { addToShopping } from "../../boodschappen/actions";
import { planRecipe } from "../../weekmenu/actions";
import { createFolder, createShareLink, deleteRecipe, setCooked, setFavorite, setInFolder, stopSharing } from "../actions";
import type { FolderRow } from "@/lib/recipes";

export function RecipeClient({ recipe, folders, inFolders }: { recipe: ViewRecipe; folders: FolderRow[] | null; inFolders: string[] }) {
  const router = useRouter();
  return (
    <RecipeView
      hasTabBar
      recipe={recipe}
      library={{
        cookedCount: recipe.cooked_count ?? 0,
        lastCookedAt: recipe.last_cooked_at ?? null,
        folders,
        inFolders,
        onCooked: (cooked) => setCooked(recipe.id, cooked),
        onFolder: (folderId, inside) => setInFolder(folderId, recipe.id, inside),
        onCreateFolder: (name) => createFolder(name),
      }}
      onFavorite={(fav) => setFavorite(recipe.id, fav)}
      onDelete={async () => {
        const res = await deleteRecipe(recipe.id);
        if (!res.error) {
          router.push("/recepten");
          router.refresh();
        }
      }}
      actions={{
        onAddToList: (factor) =>
          addToShopping(scaleIngredients(recipe.ingredients, factor).map((i) => ({ ...i, recipe_id: recipe.id, recipe_title: recipe.title }))),
        onPlan: (day, servings) => planRecipe(day, recipe.id, servings),
        shareToken: recipe.share_token ?? null,
        onShare: () => createShareLink(recipe.id),
        onStopShare: () => stopSharing(recipe.id),
      }}
    />
  );
}
