import type { Ingredient } from "./types";

export type Aisle =
  | "groente"
  | "vlees"
  | "zuivel"
  | "brood"
  | "voorraad"
  | "kruiden"
  | "diepvries"
  | "drinken"
  | "overig";

export const AISLES: { id: Aisle; label: string; emoji: string }[] = [
  { id: "groente", label: "Groente & fruit", emoji: "🥕" },
  { id: "vlees", label: "Vlees, vis & vega", emoji: "🍗" },
  { id: "zuivel", label: "Zuivel & eieren", emoji: "🧀" },
  { id: "brood", label: "Brood & bakken", emoji: "🍞" },
  { id: "voorraad", label: "Voorraadkast", emoji: "🥫" },
  { id: "kruiden", label: "Kruiden & specerijen", emoji: "🧂" },
  { id: "diepvries", label: "Diepvries", emoji: "🧊" },
  { id: "drinken", label: "Drinken", emoji: "🥤" },
  { id: "overig", label: "Overig", emoji: "🛒" },
];

// Volgorde telt: het eerste woord dat past wint ("kokosmelk" is voorraad, niet zuivel).
const RULES: [Aisle, RegExp][] = [
  ["diepvries", /diepvries|bevroren|ijsblokjes|\bijs\b|doperwten uit de vriezer/],
  ["kruiden", /zout|(?<!rode |groene |chili)peper(?!s)|paprikapoeder|kaneel|nootmuskaat|komijn|kurkuma|kerrie|currypoeder|oregano|tijm|rozemarijn|laurier|chilivlok|cayenne|gemberpoeder|kruidnagel|vanille|bouillonblok|bouillonpoeder|kruidenmix|specerij|steranijs|kardemom|garam masala|ras el hanout|za'?atar|sumak|venkelzaad|mosterdzaad|karwij/],
  ["voorraad", /kokosmelk|bloem\b|meel|bakmeel|maizena|suiker|basterd|poedersuiker|honing|siroop|stroop|pasta\b|spaghetti|penne|fusilli|macaroni|tagliatelle|lasagne|noedel|mie\b|rijst|couscous|bulgur|quinoa|linzen|kikkererwten|bonen|blik|tomatenpuree|passata|tomatenblokjes|gepelde tomaten|olie|azijn|sojasaus|ketjap|vissaus|oestersaus|teriyaki|sriracha|sambal|mosterd|mayonaise|ketchup|pesto|bouillon|haver|muesli|cornflakes|noten|walnoot|walnoten|amandel|pinda|cashew|hazelnoot|pecan|rozijn|chocola|cacao|bakpoeder|baking soda|zuiveringszout|gist|gelatine|paneermeel|tortilla|wraps|crackers|kokos|tahin|pindakaas|jam|olijven|kappertjes|zongedroogde|augurk|ma[iï]s\b|maïskorrels/],
  ["vlees", /kip|kalkoen|rund|varken|gehakt|biefstuk|spek|ontbijtspek|bacon|ham\b|worst|chorizo|salami|lam\b|lams|vlees|filet|schnitzel|zalm|tonijn|kabeljauw|vis\b|garnal|mosselen|scampi|pangasius|tofu|tempeh|vegetarische|vega\b|kipstuk|drumstick|shoarma|pulled/],
  ["zuivel", /melk|room|slagroom|kookroom|crème fraîche|creme fraiche|yoghurt|kwark|boter|margarine|kaas|parmezaan|mozzarella|feta|ricotta|mascarpone|halloumi|geitenkaas|cheddar|ei\b|eieren|eidooier|eiwit|zure room|karnemelk|vla/],
  ["brood", /brood|stokbrood|bolletje|pita|naan|croissant|beschuit|bladerdeeg|deeg|taartbodem|biscuit|koek|lange vingers/],
  ["drinken", /\bwijn\b|bier|sap\b|jus d'orange|frisdrank|water\b|koffie|thee|espresso|rum|cognac|likeur/],
  ["groente", /ui\b|uien|sjalot|knoflook|tomaat|tomaten|paprika|courgette|aubergine|wortel|winterpeen|peen|prei|spinazie|sla\b|rucola|ijsberg|komkommer|avocado|broccoli|bloemkool|spruit|boerenkool|andijvie|witlof|champignon|paddenstoel|aardappel|zoete aardappel|pompoen|biet|selderij|bleekselderij|venkel|asperge|sperzie|boontjes|doperwt|peultje|mais|maïskolf|radijs|rode kool|spitskool|chinese kool|paksoi|taugé|lente-?ui|bosui|gember|citroen|limoen|sinaasappel|appel|peer|banaan|aardbei|framboos|frambozen|bosbes|blauwe bes|druif|druiven|mango|ananas|meloen|kiwi|perzik|nectarine|pruim|kers|granaatappel|basilicum|peterselie|koriander|munt|bieslook|dille|rabarber|kool\b|chilipeper|rode peper|groene peper|jalapeño|cherrytomaat/],
];

export function aisleFor(name: string): Aisle {
  const n = name.toLowerCase();
  for (const [aisle, re] of RULES) if (re.test(n)) return aisle;
  return "overig";
}

/** "Ui, fijngesnipperd (groot)" → "ui". Voor het samenvoegen van dezelfde dingen. */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .split(/,| - | – /)[0]
    .replace(/\b(fijn ?gesneden|gesneden|gehakt|gesnipperd|geraspt|in blokjes|in plakjes|in reepjes|vers(e)?|grote?|kleine?|rijpe?|biologische?)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number | null;
  unit: string;
  aisle: string;
  checked: boolean;
  recipe_id: string | null;
  recipe_title: string;
  created_at: string;
}

export interface NewItem {
  name: string;
  quantity: number | null;
  unit: string;
  recipe_id?: string | null;
  recipe_title?: string;
}

/**
 * Bepaalt wat er met nieuwe ingrediënten moet gebeuren: optellen bij een bestaand item
 * (zelfde naam en eenheid, nog niet afgevinkt) of als nieuw item toevoegen.
 */
export function planMerge(existing: Pick<ShoppingItem, "id" | "name" | "quantity" | "unit" | "checked">[], incoming: NewItem[]) {
  const updates = new Map<string, number>();
  const inserts: (NewItem & { aisle: Aisle })[] = [];
  const key = (name: string, unit: string) => `${normalizeName(name)}|${unit.trim().toLowerCase()}`;
  const open = new Map<string, { id: string; quantity: number | null }>();
  for (const e of existing) if (!e.checked) open.set(key(e.name, e.unit), { id: e.id, quantity: e.quantity });

  for (const item of incoming) {
    if (!item.name.trim()) continue;
    const k = key(item.name, item.unit);
    const hit = open.get(k);
    if (hit && hit.quantity !== null && item.quantity !== null) {
      const next = Math.round((hit.quantity + item.quantity) * 100) / 100;
      hit.quantity = next;
      if (hit.id.startsWith("new:")) {
        const idx = Number(hit.id.slice(4));
        inserts[idx].quantity = next;
      } else updates.set(hit.id, next);
      continue;
    }
    if (hit && hit.quantity === null && item.quantity === null) continue; // "zout" staat er al
    const idx = inserts.push({ ...item, name: item.name.trim(), aisle: aisleFor(item.name) }) - 1;
    open.set(k, { id: `new:${idx}`, quantity: item.quantity });
  }
  return { updates: [...updates].map(([id, quantity]) => ({ id, quantity })), inserts };
}

export function scaleIngredients(ingredients: Ingredient[], factor: number): NewItem[] {
  return ingredients
    .filter((i) => i.name.trim())
    .map((i) => ({ name: i.name, unit: i.unit, quantity: i.quantity === null ? null : Math.round(i.quantity * factor * 100) / 100 }));
}

// Dingen die bijna iedereen in huis heeft; die tellen niet mee bij "wat kan ik maken".
export const STAPLES = /^(zout|peper|zwarte peper|peper en zout|zout en peper|water|olie|olijfolie|zonnebloemolie|boter|suiker|bloem|azijn)$/;

/** Enkelvoud en meervoud: "tomaat" ↔ "tomaten", "ui" ↔ "uien", "paprika" ↔ "paprika's". */
export function wordForms(word: string): string[] {
  const w = word.toLowerCase().trim();
  const forms = new Set([w, `${w}s`, `${w}'s`, `${w}en`]);
  const dbl = w.match(/^(.*)([aeou])\2([^aeiou])$/); // tomaat → tomaten
  if (dbl) forms.add(`${dbl[1]}${dbl[2]}${dbl[3]}en`);
  if (w.endsWith("en") && w.length > 4) {
    const base = w.slice(0, -2);
    forms.add(base);
    const single = base.match(/^(.*[^aeiou])([aeou])([^aeiou])$/); // tomaten → tomaat
    if (single) forms.add(`${single[1]}${single[2]}${single[2]}${single[3]}`);
  }
  if (/'?s$/.test(w)) forms.add(w.replace(/'?s$/, ""));
  return [...forms];
}

/** Past een woord dat je in huis hebt ("kip") bij een ingrediënt ("kipfilet in blokjes")? */
export function matchesPantry(ingredient: string, have: string): boolean {
  const h = have.toLowerCase().trim();
  if (h.length < 2) return false;
  const ing = normalizeName(ingredient);
  const words = ing.split(/[\s-]+/);
  const forms = wordForms(h);
  if (h.includes(" ")) return ing.includes(h);
  // "kip" past bij "kipfilet", "rijst" bij "zilvervliesrijst", maar "ui" niet bij "fruit".
  return words.some((word) => forms.some((f) => word === f || (f.length >= 3 && (word.startsWith(f) || word.endsWith(f)))));
}
