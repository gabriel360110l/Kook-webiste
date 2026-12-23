import { normalizeName, type ShoppingItem } from "../shopping";
import { findPack, leftovers, PACK_UNITS, sortLeftovers, type Leftover } from "../verpakking";
import { gram, vindKast, vindProduct } from "./gerecht";
import type { Product } from "./producten";
import { koop, over, perStuk, type Regel } from "./reken";
import { WINKELS, type WinkelId } from "./types";

type Item = Pick<ShoppingItem, "id" | "name" | "quantity" | "unit" | "checked">;

/**
 * Op je eigen lijst kun je alles typen. "Tomatensoep" is geen tomaat en "kattenvoer zalm" geen zalm:
 * dan liever geen prijs dan een foute.
 */
const IETS_ANDERS =
  /(soep|sap|taart|chips|kroket(je)?|drank|voer|salade|koek(je)?|thee|jam|vla|\bijs|burger|nugget|snack|pizza|quiche|shampoo|zeep|middel)(s|en|jes)?\b|(?<!tomaten)saus|(chocolade|karne|haver|amandel|soja|rijst|baby|koffie)melk|[a-z]{5,}yoghurt|gerookte|à la|a la/;

export function productVoor(naam: string): Product | null {
  if (vindKast(naam)) return null;
  const p = vindProduct(naam);
  return p && !IETS_ANDERS.test(normalizeName(naam)) ? p : null;
}

/** Hoeveel gram of ml iemand wil. Alleen "melk", "2 pakken melk" of "2 melk" telt in verpakkingen van de winkel. */
function wil(i: Item, p: Product, inhoud: number): number | null {
  const g = gram(i.quantity, i.unit, p.maten);
  if (g !== null) return g;
  if (i.quantity === null) return inhoud;
  const u = i.unit.trim().toLowerCase();
  return !u || u.startsWith("stuk") || PACK_UNITS.test(u) ? i.quantity * inhoud : null;
}

export interface RijPrijs {
  regel: Regel;
  /** Staat hetzelfde product vaker op de lijst, dan staat de prijs maar bij één regel. Dit is de naam van die regel. */
  bij: string | null;
}

export interface LijstPrijs {
  /** Per regel van de lijst. Ontbreekt = we weten de prijs niet. */
  rijen: Map<string, RijPrijs>;
  /** Wat nog open staat, en wat al in je mandje ligt. */
  open: number;
  mandje: number;
}

export function prijsLijst(items: Item[], winkel: WinkelId): LijstPrijs {
  const groepen = new Map<string, { product: Product; items: Item[]; nodig: number }>();
  for (const i of items) {
    const product = productVoor(i.name);
    const nodig = product && wil(i, product, product.prijs[winkel][1]);
    if (!product || !nodig) continue;
    const g = groepen.get(product.id) ?? { product, items: [], nodig: 0 };
    g.items.push(i);
    g.nodig += nodig;
    groepen.set(product.id, g);
  }
  const uit: LijstPrijs = { rijen: new Map(), open: 0, mandje: 0 };
  for (const g of groepen.values()) {
    const regel = koop(g.product, g.nodig, winkel);
    // Wie het eerste is afgevinkt, heeft het pak in zijn mandje gelegd.
    const drager = g.items.find((i) => i.checked) ?? g.items[0];
    for (const i of g.items) uit.rijen.set(i.id, { regel, bij: i === drager ? null : drager.name });
    uit[drager.checked ? "mandje" : "open"] += regel.prijs;
  }
  return uit;
}

/** De hele lijst bij elke winkel, goedkoopste eerst. */
export function vergelijkLijst(items: Item[]): { winkel: WinkelId; prijs: number }[] {
  return WINKELS.map((w) => {
    const p = prijsLijst(items, w.id);
    return { winkel: w.id, prijs: p.open + p.mandje };
  }).sort((a, b) => a.prijs - b.prijs);
}

/** Wat je overhoudt, met de verpakkingen van deze winkel. Voor de rest gelden de gewone maten. */
export function restjesBij(items: Item[], prijs: LijstPrijs): Leftover[] {
  const uit = leftovers(items.filter((i) => !prijs.rijen.has(i.id)));
  for (const i of items) {
    const r = prijs.rijen.get(i.id);
    const pak = findPack(i.name);
    if (!r || r.bij || !pak || pak.base === "stuk" || perStuk(r.regel.product) || !over(r.regel)) continue;
    const { aantal, inhoud, nodig } = r.regel;
    uit.push({ product: pak.product, amount: Math.round((aantal * inhoud - nodig) / 10) * 10, base: pak.base, fresh: pak.fresh, tip: pak.tip });
  }
  return sortLeftovers(uit);
}
