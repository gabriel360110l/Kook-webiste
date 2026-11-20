import { normalizeName } from "./shopping";

export type Piece = { text: string; bold: boolean };

const LETTER = "\\p{L}";
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Zoekwoorden uit de ingrediëntenlijst: "2 verse eieren" wordt "eieren", plus enkelvoud en het laatste woord. */
export function ingredientTerms(names: string[]): string[] {
  const terms = new Set<string>();
  // "zout en peper" telt als twee ingrediënten.
  const parts = names.flatMap((n) => normalizeName(n).split(/\s+(?:en|of|&)\s+|\//));
  for (const raw of parts) {
    const name = raw.replace(/[^\p{L}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
    if (name.length < 2) continue;
    terms.add(name);
    const words = name.split(" ");
    const last = words[words.length - 1];
    if (words.length > 1 && last.length >= 4) terms.add(last);
    // Enkelvoud erbij, zodat "uien" ook "ui" vindt en "eieren" ook "ei".
    for (const w of [name, last]) {
      if (w === "eieren") terms.add("ei");
      else if (w.length > 4 && w.endsWith("en")) terms.add(w.slice(0, -2));
      else if (w.length > 4 && w.endsWith("s")) terms.add(w.slice(0, -1));
    }
  }
  return [...terms].filter((t) => t.length >= 2).sort((a, b) => b.length - a.length);
}

/**
 * Splitst een bereidingsstap in stukjes, waarbij ingrediënten en oventemperaturen
 * ("180 graden", "200°C") dikgedrukt worden.
 */
export function highlightStep(text: string, names: string[]): Piece[] {
  const terms = ingredientTerms(names);
  const parts: string[] = [
    // Temperaturen
    `\\d{2,3}\\s*(?:°\\s*[CF]?|graden(?:\\s+celsius)?)(?![${LETTER}])`,
  ];
  if (terms.length) {
    // Een woord met een korte Nederlandse uitgang telt mee: ei → eieren, ui → uien, wortel → wortels.
    parts.push(`(?<![${LETTER}])(?:${terms.map(escape).join("|")})(?:eren|en|s|'s|n|jes|tjes|tje|e)?(?![${LETTER}])`);
  }
  const re = new RegExp(parts.join("|"), "giu");
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i), bold: false });
    out.push({ text: m[0], bold: true });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), bold: false });
  return out;
}

/** Welke ingrediënten (op volgorde van de lijst) in deze stap genoemd worden. */
export function ingredientsInStep(text: string, names: string[]): number[] {
  const out: number[] = [];
  names.forEach((name, i) => {
    const terms = ingredientTerms([name]);
    if (!terms.length) return;
    const re = new RegExp(`(?<![${LETTER}])(?:${terms.map(escape).join("|")})(?:eren|en|s|'s|n|jes|tjes|tje|e)?(?![${LETTER}])`, "iu");
    if (re.test(text)) out.push(i);
  });
  return out;
}
