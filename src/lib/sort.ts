import { totalMinutes } from "./format";
import type { Recipe } from "./types";

export type Sort = "nieuwste" | "az" | "snelste";

/** Zet recepten in de gekozen volgorde. Recepten zonder tijd komen bij "snelste" achteraan. */
export function sortRecipes<T extends Pick<Recipe, "title" | "created_at" | "prep_minutes" | "cook_minutes">>(list: T[], sort: Sort): T[] {
  const copy = [...list];
  if (sort === "az") return copy.sort((a, b) => a.title.localeCompare(b.title, "nl", { sensitivity: "base" }));
  if (sort === "snelste") {
    return copy.sort((a, b) => {
      const ta = totalMinutes(a.prep_minutes, a.cook_minutes) ?? Infinity;
      const tb = totalMinutes(b.prep_minutes, b.cook_minutes) ?? Infinity;
      return ta - tb || a.title.localeCompare(b.title, "nl");
    });
  }
  return copy.sort((a, b) => b.created_at.localeCompare(a.created_at));
}
