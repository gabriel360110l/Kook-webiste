"use client";

import { useRouter } from "next/navigation";
import { RecipeView, type ViewRecipe } from "@/components/RecipeView";
import { deleteRecipe, setFavorite } from "../actions";

export function RecipeClient({ recipe }: { recipe: ViewRecipe }) {
  const router = useRouter();
  return (
    <RecipeView
      recipe={recipe}
      onFavorite={(fav) => setFavorite(recipe.id, fav)}
      onDelete={async () => {
        const res = await deleteRecipe(recipe.id);
        if (!res.error) {
          router.push("/recepten");
          router.refresh();
        }
      }}
    />
  );
}
