import { totalMinutes } from "../format";
import { ONTDEK } from "../ontdek";
import { maakGerecht } from "./gerecht";
import type { Gerecht } from "./types";

/** Alle Ontdek-gerechten waarvan we elk ingrediënt kennen. */
export const ONTDEK_GERECHTEN: Gerecht[] = ONTDEK.filter((r) => r.category === "koken").flatMap((r) => {
  const g = maakGerecht({
    id: `ontdek:${r.slug}`,
    titel: r.title,
    foto: r.photo?.src ?? "",
    minuten: totalMinutes(r.prep_minutes, r.cook_minutes),
    porties: r.servings,
    dieet: r.diet,
    ingredienten: r.ingredients,
    stappen: r.steps,
  });
  return g ? [g] : [];
});
