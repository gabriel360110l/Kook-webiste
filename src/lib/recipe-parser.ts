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
  "snuf", "snufje", "mespunt", "teen", "teentje", "teentjes", "blik", "blikje", "blikjes", "pot", "potje", "pak", "pakje",
  "zakje", "stuk", "stuks", "plak", "plakken", "bos", "bosje", "takje", "takjes", "scheutje",
  "milliliter", "milliliters", "ounce", "ounces", "tablespoon", "tablespoons", "teaspoon", "teaspoons", "pound", "pounds",
  "handje", "handvol", "tenen", "eetlepel", "pinch",
  "cm", "bosjes", "stukje", "stukjes", "sneetje", "sneetjes", "blaadje", "blaadjes", "stengel", "stengels", "krop", "kropje", "bol", "bollen", "rol", "rollen", "blikken", "pakken", "vel", "vellen",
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

export function decodeEntities(s: string): string {
  const once = (t: string) =>
    t
      .replace(/&nbsp;/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
      .replace(/&ldquo;|&rdquo;/g, '"')
      .replace(/&ndash;/g, "–")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&frac12;/g, "½")
      .replace(/&frac14;/g, "¼")
      .replace(/&frac34;/g, "¾")
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&amp;/g, "&");
  // Sommige sites coderen dubbel (&amp;amp;), dus twee keer.
  return once(once(s));
}

/** Haalt "Recept voor ...", "... recipe" en "| Sitenaam" van een titel af. */
export function cleanTitle(title: string): string {
  let t = title.trim();
  t = t.replace(/\s+\|\s+[^|]{2,40}$/, "");
  t = t.replace(/^(recept( voor)?|recipe( for)?)\s*:?\s+/i, "");
  t = t.replace(/\s+(recept|recipe)$/i, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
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
      const parts = v
        .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h\d>/gi, "\n")
        // Nieuwe regel, "2. ..." of aan elkaar geplakte zinnen ("graden.Verhit") = nieuwe stap.
        .split(/\n+|(?<=\.)\s+(?=\d+\.\s)|(?<=[a-zà-ÿ)]\.)(?=[A-ZÀ-Ý])/)
        .map((s) => cleanText(s))
        .filter((s) => s.length > 2);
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
  for (const item of asArray(value as unknown[])) {
    if (typeof item === "string" && item.trim()) return item.trim();
    if (item && typeof item === "object") {
      const url = (item as Record<string, unknown>).url ?? (item as Record<string, unknown>).contentUrl;
      if (typeof url === "string" && url.trim()) return url.trim();
    }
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

/**
 * Haalt een recept uit de HTML van een pagina. Eerst schema.org JSON-LD (de meeste sites),
 * dan microdata (itemprop), en als laatste de koppen "Ingrediënten" en "Bereiding" in de tekst.
 */
export function extractRecipeFromHtml(html: string, sourceUrl: string): Partial<RecipeInput> | null {
  const fromLd = extractFromJsonLd(html, sourceUrl);
  const good = (r: Partial<RecipeInput> | null) => !!r && (r.ingredients?.length ?? 0) > 0 && (r.steps?.length ?? 0) > 0;
  if (good(fromLd)) return withImageFallback(fromLd!, html, sourceUrl);
  const fromMicro = extractFromMicrodata(html, sourceUrl);
  if (good(fromMicro)) return withImageFallback({ ...fromMicro, ...pickFilled(fromLd) }, html, sourceUrl);
  const fromHeadings = extractFromHeadings(html, sourceUrl);
  if (fromHeadings) {
    const merged = { ...fromHeadings, ...pickFilled(fromMicro), ...pickFilled(fromLd) };
    if (!merged.ingredients?.length) merged.ingredients = fromHeadings.ingredients;
    if (!merged.steps?.length) merged.steps = fromHeadings.steps;
    return withImageFallback(merged, html, sourceUrl);
  }
  const last = fromLd ?? fromMicro;
  return last ? withImageFallback(last, html, sourceUrl) : null;
}

function pickFilled(r: Partial<RecipeInput> | null): Partial<RecipeInput> {
  if (!r) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(r)) {
    if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    out[k] = v;
  }
  return out as Partial<RecipeInput>;
}

function absoluteUrl(src: string, base: string): string {
  try {
    const u = new URL(src, base);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function withImageFallback(r: Partial<RecipeInput>, html: string, sourceUrl: string): Partial<RecipeInput> {
  if (r.title) r = { ...r, title: cleanTitle(r.title) };
  if (r.image_url) return r;
  const og = extractBasicMeta(html, sourceUrl).image_url ?? "";
  return { ...r, image_url: og ? absoluteUrl(og, sourceUrl) : "" };
}

/** Geeft de inhoud van het element dat begint op `start` (telt geneste tags met dezelfde naam). */
function elementInner(html: string, start: number): string {
  const open = html.slice(start).match(/^<([a-z0-9]+)[^>]*>/i);
  if (!open) return "";
  const tag = open[1].toLowerCase();
  if (/^(meta|img|link|br|input)$/.test(tag)) return "";
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  re.lastIndex = start + open[0].length;
  let depth = 1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[0].endsWith("/>")) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(start + open[0].length, m.index);
  }
  return html.slice(start + open[0].length, start + open[0].length + 5000);
}

function listItems(fragment: string): string[] {
  return [...fragment.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => cleanText(m[1])).filter((t) => t.length > 1);
}

function microValues(html: string, prop: string): { text: string; content: string; inner: string }[] {
  const out: { text: string; content: string; inner: string }[] = [];
  const re = new RegExp(`<[a-z0-9]+[^>]*itemprop=["'](?:[^"']*\\s)?${prop}(?:\\s[^"']*)?["'][^>]*>`, "gi");
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const content = m[0].match(/\s(?:content|src|href)=["']([^"']*)["']/i)?.[1] ?? "";
    const inner = elementInner(html, m.index);
    out.push({ text: cleanText(inner), content: decodeEntities(content), inner });
  }
  return out;
}

function extractFromMicrodata(html: string, sourceUrl: string): Partial<RecipeInput> | null {
  if (!/itemtype=["'][^"']*schema\.org\/Recipe["']/i.test(html) && !/itemprop=["'](recipeIngredient|ingredients)["']/i.test(html)) return null;
  const ingredients = [...microValues(html, "recipeIngredient"), ...microValues(html, "ingredients")]
    .map((v) => v.content || v.text)
    .filter((t) => t && t.length < 200);
  const instr = microValues(html, "recipeInstructions");
  let steps: string[] = [];
  for (const v of instr) {
    const items = listItems(v.inner);
    steps.push(...(items.length ? items : parseSteps(v.inner)));
  }
  steps = steps.filter(Boolean);
  const name = microValues(html, "name").find((v) => v.text || v.content);
  const first = (prop: string) => {
    const v = microValues(html, prop)[0];
    return v ? v.content || v.text : "";
  };
  const prep = parseIsoDuration(first("prepTime"));
  let cook = parseIsoDuration(first("cookTime"));
  const total = parseIsoDuration(first("totalTime"));
  if (cook === null && total !== null) cook = prep !== null ? Math.max(total - prep, 0) || null : total;
  const image = first("image");
  return {
    title: name ? name.content || name.text : "",
    description: first("description").slice(0, 500),
    category: guessCategory({ name: name?.text, recipeCategory: first("recipeCategory"), keywords: first("keywords") }),
    servings: parseServings(first("recipeYield")),
    prep_minutes: prep,
    cook_minutes: cook,
    image_url: image ? absoluteUrl(image, sourceUrl) : "",
    source_type: "link",
    source_url: sourceUrl,
    ingredients: [...new Set(ingredients)].map(parseIngredientLine),
    steps,
  };
}

const ING_HEAD = /^(ingredi[eë]nten|ingredients?|benodigdheden|wat heb je nodig|boodschappen|dit heb je nodig|zutaten)\b/i;
const STEP_HEAD = /^(bereiding(swijze)?|werkwijze|instructies|instructions?|method|directions|zo maak je het|aan de slag|preparation|bereiden)\b/i;

/** Laatste redmiddel: zoekt koppen als "Ingrediënten" en "Bereiding" in gewone pagina-tekst. */
function extractFromHeadings(html: string, sourceUrl: string): Partial<RecipeInput> | null {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>|<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>/gi, "");
  // Koppen en vetgedrukte woorden apart van alinea's zoeken: een <strong> staat vaak binnen een <p>.
  const heads = [...body.matchAll(/<(h[1-6]|strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi), ...body.matchAll(/<(p|div)\b[^>]*>([^<]{2,40})<\/\1>/gi)]
    .map((m) => ({ index: m.index!, end: m.index! + m[0].length, text: cleanText(m[2]).replace(/[:：]$/, "") }))
    .filter((h) => h.text.length > 0 && h.text.length < 40);
  const after = (head: { end: number }) => body.slice(head.end, head.end + 15000);
  let ingredients: string[] = [];
  for (const h of heads.filter((x) => ING_HEAD.test(x.text))) {
    const rest = after(h);
    const list = rest.match(/<(ul|ol)\b[^>]*>[\s\S]*?<\/\1>/i);
    if (list && list.index! < 1500) {
      ingredients = listItems(list[0]);
      if (ingredients.length) break;
    }
  }
  let steps: string[] = [];
  for (const h of heads.filter((x) => STEP_HEAD.test(x.text))) {
    const rest = after(h);
    const list = rest.match(/<(ol|ul)\b[^>]*>[\s\S]*?<\/\1>/i);
    if (list && list.index! < 800) {
      steps = listItems(list[0]);
    } else {
      const stop = rest.search(/<h[1-6]\b/i);
      const chunk = stop > 0 ? rest.slice(0, stop) : rest.slice(0, 4000);
      steps = chunk
        .replace(/<br\s*\/?>|<\/p>|<\/div>|<\/li>/gi, "\n")
        .split(/\n+/)
        .map((t) => cleanText(t))
        .filter((t) => t.length > 15);
    }
    if (steps.length) break;
  }
  if (!ingredients.length && !steps.length) return null;
  const meta = extractBasicMeta(html, sourceUrl);
  const h1 = cleanText(body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");
  return {
    ...meta,
    title: h1 || meta.title,
    category: guessCategory({ name: h1 || meta.title }),
    ingredients: ingredients.map(parseIngredientLine),
    steps,
  };
}

function extractFromJsonLd(html: string, sourceUrl: string): Partial<RecipeInput> | null {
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
