import type { Ingredient, RecipeInput } from "./types";

/** Zet een ISO 8601-duur (bijv. "PT1H30M") om naar minuten. */
export function parseIsoDuration(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const m = value.match(/^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
  if (!m) return null;
  const [, d, h, min, s] = m;
  const total = Number(d ?? 0) * 1440 + Number(h ?? 0) * 60 + Number(min ?? 0) + Number(s ?? 0) / 60;
  return total > 0 ? Math.round(total) : null;
}

const UNICODE_FRACTIONS: Record<string, number> = {
  "½": 0.5, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 0.25, "¾": 0.75, "⅕": 0.2, "⅛": 0.125,
};

const UNITS = [
  "g", "gr", "gram", "kg", "kilo", "mg", "ml", "cl", "dl", "l", "liter",
  "el", "eetlepel", "eetlepels", "tl", "theelepel", "theelepels", "kl", "koffielepel",
  "kop", "kopje", "kopjes", "cup", "cups", "tbsp", "tsp", "oz", "lb",
  "snuf", "snufje", "mespunt", "teen", "teentje", "teentjes", "blik", "blikje", "pak", "pakje",
  "zakje", "stuk", "stuks", "plak", "plakken", "bos", "bosje", "takje", "takjes", "scheutje",
];

function parseNumber(token: string): number | null {
  if (UNICODE_FRACTIONS[token] !== undefined) return UNICODE_FRACTIONS[token];
  const mixed = token.match(/^(\d+)([½⅓⅔¼¾⅕⅛])$/);
  if (mixed) return Number(mixed[1]) + UNICODE_FRACTIONS[mixed[2]];
  const frac = token.match(/^(\d+)\/(\d+)$/);
  if (frac && Number(frac[2]) !== 0) return Number(frac[1]) / Number(frac[2]);
  const num = token.replace(",", ".");
  if (/^\d+(\.\d+)?$/.test(num)) return Number(num);
  return null;
}

/** Splitst een regel als "250 g bloem" in hoeveelheid, eenheid en naam. */
export function parseIngredientLine(line: string): Ingredient {
  const text = line.replace(/\s+/g, " ").trim();
  const tokens = text.split(" ");
  let quantity: number | null = null;
  let i = 0;

  const first = tokens[0] ? parseNumber(tokens[0]) : null;
  if (first !== null) {
    quantity = first;
    i = 1;
    // "1 1/2" of "1 ½"
    const second = tokens[1] ? parseNumber(tokens[1]) : null;
    if (second !== null && second < 1) {
      quantity += second;
      i = 2;
    }
  } else {
    // "250g" aan elkaar
    const glued = tokens[0]?.match(/^(\d+(?:[.,]\d+)?)([a-zA-Z]+)$/);
    if (glued && UNITS.includes(glued[2].toLowerCase())) {
      return { quantity: Number(glued[1].replace(",", ".")), unit: glued[2], name: tokens.slice(1).join(" ") };
    }
  }

  let unit = "";
  if (quantity !== null && tokens[i] && UNITS.includes(tokens[i].toLowerCase().replace(/\.$/, ""))) {
    unit = tokens[i];
    i += 1;
  }
  const name = tokens.slice(i).join(" ");
  return { quantity, unit, name: name || (quantity === null ? text : "") };
}

/** Rekent een hoeveelheid om en maakt er een nette tekst van. */
export function formatQuantity(quantity: number | null, factor = 1): string {
  if (quantity === null) return "";
  const value = quantity * factor;
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const rest = rounded - whole;
  const fractions: [number, string][] = [[0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1 / 3, "⅓"], [2 / 3, "⅔"]];
  for (const [f, s] of fractions) {
    if (Math.abs(rest - f) < 0.02) return whole > 0 ? `${whole}${s}` : s;
  }
  return String(rounded).replace(".", ",");
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return decodeEntities(value.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function isRecipeNode(node: unknown): node is Record<string, unknown> {
  if (!node || typeof node !== "object") return false;
  const type = (node as Record<string, unknown>)["@type"];
  return asArray(type as string | string[]).some((t) => typeof t === "string" && t.toLowerCase() === "recipe");
}

function findRecipe(data: unknown): Record<string, unknown> | null {
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = findRecipe(item);
      if (found) return found;
    }
    return null;
  }
  if (!data || typeof data !== "object") return null;
  if (isRecipeNode(data)) return data;
  const obj = data as Record<string, unknown>;
  if (obj["@graph"]) return findRecipe(obj["@graph"]);
  if (obj.mainEntity) return findRecipe(obj.mainEntity);
  return null;
}

function parseSteps(value: unknown): string[] {
  const steps: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") {
      const parts = cleanText(v)
        .split(/\n+|(?<=\.)\s+(?=\d+\.\s)/)
        .map((s) => s.trim())
        .filter(Boolean);
      steps.push(...parts);
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (o.itemListElement) walk(o.itemListElement); // HowToSection
      else if (o.text) steps.push(cleanText(o.text));
      else if (o.name) steps.push(cleanText(o.name));
    }
  };
  walk(value);
  return steps.filter(Boolean);
}

function parseImage(value: unknown): string {
  const first = asArray(value as unknown[])[0];
  if (typeof first === "string") return first;
  if (first && typeof first === "object") {
    const url = (first as Record<string, unknown>).url;
    if (typeof url === "string") return url;
  }
  return "";
}

function parseServings(value: unknown): number | null {
  for (const v of asArray(value as unknown[])) {
    if (typeof v === "number" && v > 0) return Math.round(v);
    if (typeof v === "string") {
      const m = v.match(/\d+/);
      if (m) return Number(m[0]);
    }
  }
  return null;
}

function guessCategory(recipe: Record<string, unknown>): "koken" | "bakken" {
  const text = [recipe.recipeCategory, recipe.keywords, recipe.name]
    .flatMap((v) => asArray(v as unknown[]))
    .filter((v): v is string => typeof v === "string")
    .join(" ")
    .toLowerCase();
  return /bak|taart|cake|koek|brood|cookie|dessert|baking|bread|muffin|brownie|gebak|pie/.test(text) ? "bakken" : "koken";
}

/** Haalt een recept uit de HTML van een pagina via schema.org Recipe JSON-LD. */
export function extractRecipeFromHtml(html: string, sourceUrl: string): Partial<RecipeInput> | null {
  const scripts = html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const match of scripts) {
    let data: unknown;
    try {
      data = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    const recipe = findRecipe(data);
    if (!recipe) continue;

    const prep = parseIsoDuration(recipe.prepTime);
    let cook = parseIsoDuration(recipe.cookTime);
    const total = parseIsoDuration(recipe.totalTime);
    if (cook === null && total !== null) cook = prep !== null ? Math.max(total - prep, 0) || null : total;

    let image = parseImage(recipe.image);
    if (image) {
      try {
        image = new URL(image, sourceUrl).toString();
      } catch {
        image = "";
      }
    }

    return {
      title: cleanText(recipe.name),
      description: cleanText(recipe.description),
      category: guessCategory(recipe),
      servings: parseServings(recipe.recipeYield),
      prep_minutes: prep,
      cook_minutes: cook,
      image_url: image,
      source_type: "link",
      source_url: sourceUrl,
      ingredients: asArray(recipe.recipeIngredient as unknown[])
        .map((v) => cleanText(v))
        .filter(Boolean)
        .map(parseIngredientLine),
      steps: parseSteps(recipe.recipeInstructions),
    };
  }
  return null;
}

/** Valt terug op Open Graph-titel en -afbeelding als er geen recept-blok is. */
export function extractBasicMeta(html: string, sourceUrl: string): Partial<RecipeInput> {
  const meta = (prop: string) => {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, "i");
    return cleanText(html.match(re)?.[1] ?? html.match(re2)?.[1] ?? "");
  };
  const title = meta("og:title") || cleanText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  return {
    title,
    description: meta("og:description") || meta("description"),
    image_url: meta("og:image"),
    source_type: "link",
    source_url: sourceUrl,
  };
}
