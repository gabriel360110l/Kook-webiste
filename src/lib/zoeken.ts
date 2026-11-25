import { groupByDish, sourceName, type DishGroup } from "./gerecht";
import { totalMinutes } from "./format";
import { matchesSearch } from "./search";
import type { Category } from "./types";

/** Eén variant in Zoeken: een openbaar recept, een linkkaartje of een Kookboek-recept uit Ontdek. */
export interface IndexItem {
  kind: "recept" | "link" | "kookboek";
  /** Recept-id, de link zelf, of de Ontdek-slug. */
  id: string;
  title: string;
  href: string;
  /** Link naar een andere website (opent het origineel). */
  external: boolean;
  /** "@sanne", "24kitchen.nl", "TikTok @kokjan" of "Kookboek". */
  source: string;
  category: Category | null;
  minutes: number | null;
  servings: number | null;
  /** Null bij linkkaartjes: die tonen we bewust niet (auteursrecht). */
  ingredients: string[] | null;
  image: string;
  /** Hoe vaak bewaard (alleen bij linkkaartjes). */
  saves: number;
  /** Gemiddeld aantal sterren en aantal reviews (alleen openbare recepten). */
  rating: number | null;
  reviews: number;
  /** Bayesiaanse score uit de database: hoger = beter. 0 als die er (nog) niet is. */
  score: number;
}

export interface RawIndex {
  recipes: {
    id: string;
    title: string;
    category: Category;
    servings: number | null;
    prep_minutes: number | null;
    cook_minutes: number | null;
    image_url: string;
    author: string;
    ingredients: string[];
    rating?: number | string | null;
    reviews?: number;
    score?: number | string | null;
  }[];
  links: { url: string; title: string; source_type: string; tiktok_author: string | null; saves: number }[];
}

export interface OntdekLike {
  slug: string;
  title: string;
  category: Category;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  ingredients: { name: string }[];
  photo: { src: string } | null;
}

/** Zet alles om naar één soort lijst. */
export function buildIndex(raw: RawIndex, ontdek: OntdekLike[]): IndexItem[] {
  const recipes: IndexItem[] = raw.recipes.map((r) => ({
    kind: "recept",
    id: r.id,
    title: r.title,
    href: `/recept/${r.id}`,
    external: false,
    source: `@${r.author}`,
    category: r.category,
    minutes: totalMinutes(r.prep_minutes, r.cook_minutes),
    servings: r.servings,
    ingredients: r.ingredients ?? [],
    image: r.image_url,
    saves: 0,
    rating: r.reviews && r.rating != null ? Number(r.rating) : null,
    reviews: Number(r.reviews ?? 0),
    score: Number(r.score ?? 0) || 0,
  }));
  const own: IndexItem[] = ontdek.map((r) => ({
    kind: "kookboek",
    id: r.slug,
    title: r.title,
    href: `/recepten/ontdek/${r.slug}`,
    external: false,
    source: "Kookboek",
    category: r.category,
    minutes: totalMinutes(r.prep_minutes, r.cook_minutes),
    servings: r.servings,
    ingredients: r.ingredients.map((i) => i.name),
    image: r.photo?.src ?? "",
    saves: 0,
    rating: null,
    reviews: 0,
    score: 0,
  }));
  const links: IndexItem[] = raw.links
    .filter((l) => /^https:\/\//.test(l.url) && l.title?.trim())
    .map((l) => {
      const tiktok = l.source_type === "tiktok" || /tiktok\.com/.test(l.url);
      const author = (l.tiktok_author ?? "").replace(/^@/, "");
      return {
        kind: "link",
        id: l.url,
        title: l.title.trim().slice(0, 200),
        href: l.url,
        external: true,
        source: tiktok ? (author ? `TikTok @${author}` : "TikTok") : sourceName(l.url),
        category: null,
        minutes: null,
        servings: null,
        ingredients: null,
        image: "",
        saves: Math.max(1, Number(l.saves) || 1),
        rating: null,
        reviews: 0,
        score: 0,
      };
    });
  return [...recipes, ...own, ...links];
}

const KIND_ORDER = { recept: 0, kookboek: 1, link: 2 } as const;

/**
 * Volgorde binnen een gerecht: eerst recepten van koks (best beoordeeld bovenaan),
 * dan Kookboek-recepten, dan links die vaak bewaard zijn.
 */
export function sortVariants(items: IndexItem[]): IndexItem[] {
  return [...items].sort(
    (a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || b.score - a.score || b.reviews - a.reviews || b.saves - a.saves || a.title.localeCompare(b.title, "nl"),
  );
}

/** Snelste eerst; zonder tijd achteraan. */
export function sortByTime(items: IndexItem[]): IndexItem[] {
  return [...items].sort((a, b) => (a.minutes ?? Infinity) - (b.minutes ?? Infinity) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}

/** De best beoordeelde variant van een gerecht (alleen als er reviews zijn). */
export function bestRated(items: IndexItem[]): IndexItem | null {
  return items.filter((i) => i.reviews > 0 && i.rating).sort((a, b) => b.score - a.score)[0] ?? null;
}

export type SearchGroup = DishGroup<IndexItem>;

/** Alle gerechten, met de meeste varianten bovenaan. */
export function dishGroups(items: IndexItem[]): SearchGroup[] {
  return groupByDish(items, (i) => i.title)
    .map((g) => ({ ...g, items: sortVariants(g.items) }))
    .sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name, "nl"));
}

/** Gerechten die passen bij de zoekopdracht (naam, titels of ingrediënten). */
export function searchGroups(groups: SearchGroup[], query: string): SearchGroup[] {
  if (!query.trim()) return groups;
  return groups.filter(
    (g) =>
      matchesSearch(g.name, query) ||
      g.items.some((i) => matchesSearch(`${i.title} ${i.source} ${(i.ingredients ?? []).join(" ")}`, query)),
  );
}
