import { dietFlags, type DietFlags, type DietKey } from "./diet";
import { totalMinutes } from "./format";
import { matchesSearch } from "./search";
import type { Category, Recipe } from "./types";

/** Een map: alles, favorieten, gemaakt, of een eigen map (id). */
export type Folder = "alle" | "favorieten" | "gemaakt" | string;

export type FilterItem = Pick<Recipe, "id" | "title" | "description" | "category" | "favorite" | "prep_minutes" | "cook_minutes"> & {
  ingredient_names: string;
  ingredient_list?: string[];
  cooked_count?: number;
  collection_ids?: string[];
  diet?: DietFlags;
};

export interface Filters {
  folder: Folder;
  diet: Set<DietKey>;
  category: Category | "alle";
  maxTime: number;
  query: string;
}

export const emptyFilters = (): Filters => ({ folder: "alle", diet: new Set(), category: "alle", maxTime: 0, query: "" });

/** Rekent één keer per recept uit wat erin zit. */
export function withDiet<T extends FilterItem>(item: T): T & { diet: DietFlags } {
  return { ...item, diet: item.diet ?? dietFlags([item.title, ...(item.ingredient_list ?? item.ingredient_names.split(/\s{2,}|,/))]) };
}

export function inFolder(item: FilterItem, folder: Folder): boolean {
  if (folder === "alle") return true;
  if (folder === "favorieten") return item.favorite;
  if (folder === "gemaakt") return (item.cooked_count ?? 0) > 0;
  return (item.collection_ids ?? []).includes(folder);
}

export function matchesFilters(item: FilterItem, f: Filters): boolean {
  if (!inFolder(item, f.folder)) return false;
  if (f.category !== "alle" && item.category !== f.category) return false;
  if (f.maxTime) {
    const total = totalMinutes(item.prep_minutes, item.cook_minutes);
    if (total === null || total > f.maxTime) return false;
  }
  if (f.diet.size) {
    const d = item.diet ?? withDiet(item).diet;
    for (const key of f.diet) if (d[key]) return false;
  }
  const q = f.query.trim();
  if (q && !matchesSearch(`${item.title} ${item.description} ${item.ingredient_names}`, q)) return false;
  return true;
}

/** Hoeveel filters (behalve map en zoeken) aan staan, voor het getal op de knop. */
export function activeFilterCount(f: Filters): number {
  return f.diet.size + (f.category !== "alle" ? 1 : 0) + (f.maxTime ? 1 : 0);
}

/** Schone mapnaam: geen spaties aan de randen, maximaal 60 tekens. */
export function cleanFolderName(name: string): string {
  return String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
}
