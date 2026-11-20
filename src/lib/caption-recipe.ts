/**
 * Haalt een recept uit de beschrijving (caption) van een TikTok-video.
 *
 * TikTok geeft de tekst vaak plat terug: zonder enters, met emoji's, opsommingstekens
 * en genummerde stappen door elkaar. Deze functie zoekt de kopjes (Ingrediënten,
 * Bereiding, …) en knipt de tekst op in losse ingrediënten en stappen.
 */

export interface CaptionRecipe {
  title: string;
  description: string;
  ingredients: string[];
  steps: string[];
  servings: number | null;
}

const ING_WORDS = [
  "ingrediënten", "ingredienten", "ingredients", "ingredient list", "benodigdheden", "boodschappenlijst",
  "boodschappen", "wat heb je nodig", "je hebt nodig", "what you need", "you will need", "details", "per persoon",
];
const STEP_WORDS = [
  "bereidingswijze", "bereiding", "werkwijze", "klaarmaken", "zo maak je het", "zo maak je", "aan de slag",
  "instructies", "instructions", "directions", "method", "steps", "stappen", "how to make", "how to",
];
const VERBS = [
  // Nederlands
  "verwarm", "snijd", "snij", "kook", "bak", "meng", "doe", "leg", "zet", "voeg", "schil", "was", "pel", "hak",
  "rasp", "klop", "giet", "roer", "breng", "verhit", "begin", "start", "smelt", "strooi", "besprenkel", "rooster",
  "laat", "haal", "serveer", "verdeel", "vul", "spoel", "week", "marineer", "kruid", "plet", "pureer", "mix",
  "blend", "maal", "zeef", "dep", "rol", "vouw", "garneer", "beleg",
  // Engels
  "preheat", "heat", "cook", "boil", "bake", "add", "mix", "combine", "chop", "slice", "dice", "melt", "place",
  "bring", "stir", "whisk", "pour", "season", "serve", "toss", "remove", "drain", "transfer", "in a", "in the",
  "start", "begin", "grate", "peel", "fry", "roast", "simmer", "blend", "spread", "top",
];

const PICTO = /\p{Extended_Pictographic}/u;
const BULLETS = /[•·▪▫◦●○■□►▶➤➔→✔✓✅☑\ufe0f⁃]/u;
const QTY = String.raw`(?:\d+\s\d+\/\d+|\d+(?:[.,/]\d+)?|[½⅓⅔¼¾⅕⅛])(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?`;
const NO_SPLIT_BEFORE = /\b(of|or|en|and|van|à|a|tot|to|x|plus|ca|circa|ongeveer|about|ruim|max|min)\.?$|[+&(/\d-]$/i;
/** Woorden waarmee een ingrediënt zonder hoeveelheid vaak begint ("… water Snufje zout"). */
const START_WORDS = /(?<!\d|\b(?:tl|el|theelepels?|eetlepels?|tsp|tbsp|teaspoons?|tablespoons?|g|gr|gram|ml|cups?))\s+(?=(?:Snufje|Snuf|Scheutje|Scheut|Handje|Handvol|Beetje|Mespuntje|Mespunt|Peper|Zout|Optioneel|Pinch|Salt|Pepper|Verse|Fresh)(?![\p{L}]))/gu;

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Maakt de tekst schoon: wiskunde-letters, onzichtbare tekens en hashtags weg. */
export function cleanCaption(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(/[\u2800\u200b-\u200d\u2060\ufeff]/g, " ")
    .replace(/\u2044/g, "/")
    .replace(/^(?:replying to|antwoord(?:en)? op|reply to)\s+@\S+\s*/i, "")
    .replace(/\r/g, "")
    .replace(/(^|\s)#[\p{L}\p{N}_]+/gu, " ")
    .replace(/#[\p{L}\p{N}_]+/gu, " ")
    .replace(/[ \u00a0]+\n/g, "\n")
    .trim();
}

interface Hit {
  start: number; // begin van het kopje
  end: number; // waar de inhoud begint
  label: string; // tekst tussen het kopje en de inhoud (bijv. "(8 kleine wraps)")
}

/** Zoekt een kopje als "Ingrediënten (4p):" of "BEREIDING". Geen gewone zin als "doe alle ingrediënten in de kom". */
function findHeader(text: string, words: string[], from = 0): Hit | null {
  const re = new RegExp(`(?<![\\p{L}])(${words.map(escape).join("|")})(?![\\p{L}])`, "giu");
  re.lastIndex = from;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 70);
    // "€3,25 per persoon" is geen kopje, "Per persoon:" wel
    if (/^per persoon$/i.test(m[0]) && !/^\s*:/.test(after)) continue;
    const colon = after.match(/^[^:;\n.!?,]{0,60}?[:;]/);
    if (colon) return { start: m.index, end: m.index + m[0].length + colon[0].length, label: colon[0].slice(0, -1) };
    // zonder dubbele punt: alleen als er direct een nieuwe regel, opsomming of hoeveelheid volgt
    const stop = after.match(new RegExp(`^([^\\n.!?,]{0,60}?)(?=\\n|\\t|\\s{2}|${BULLETS.source}|\\s-\\s|\\s${QTY}\\s*[\\p{L}]|\\s\\d+[.)]\\s)`, "u"));
    const upper = m[0] === m[0].toUpperCase() && /\p{Lu}/u.test(m[0]);
    if (stop && (upper || stop[1].length < 45)) {
      let label = stop[1];
      // "(voor 2 personen)" hoort bij het kopje
      if (label.includes("(") && !label.includes(")")) {
        const close = after.indexOf(")", label.length);
        if (close >= 0 && close < 70) label = after.slice(0, close + 1);
      }
      return { start: m.index, end: m.index + m[0].length + label.length, label };
    }
  }
  return null;
}

/** Posities van "1. ", "2) " enz. die als stapnummer dienen. */
function numberMarks(text: string): { index: number; n: number; len: number }[] {
  const out: { index: number; n: number; len: number }[] = [];
  const re = /(^|[\s\n])(\d{1,2})\s?[.)](?=[\s\t]+\S)\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const n = Number(m[2]);
    const index = m.index + m[1].length;
    // "1.5 tl" of "1,4 kilo" zijn hoeveelheden, geen stapnummers
    if (/^\d/.test(text.slice(m.index + m[0].length)) && n !== 1 && out.length === 0) continue;
    out.push({ index, n, len: m[0].length - m[1].length });
  }
  // houd alleen een oplopende reeks (1, 2, 3 …) over
  const runs: typeof out = [];
  let expect = 1;
  for (const mark of out) {
    if (mark.n === 1) expect = 1;
    if (mark.n === expect) {
      runs.push(mark);
      expect++;
    }
  }
  return runs;
}

function firstVerbSentence(text: string, from: number): number {
  const re = new RegExp(`(^|[.!?]\\s+|\\n|\\s{2,}|(?<=\\p{Ll}\\)?)\\s)(${VERBS.map(escape).join("|")})(?![\\p{L}])`, "giu");
  re.lastIndex = from;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const idx = m.index + m[1].length;
    if (idx < from) continue;
    // werkwoord aan het begin van een zin met een hoofdletter
    if (/\p{Lu}/u.test(text[idx])) return idx;
  }
  return -1;
}

function firstQuantity(text: string, from: number, to: number): number {
  const re = new RegExp(`(^|\\s|${PICTO.source})(${QTY})\\s*[\\p{L}]`, "gu");
  re.lastIndex = from;
  const m = re.exec(text);
  if (!m || m.index >= to) return -1;
  return m.index + m[1].length;
}

/** Knipt een stuk tekst op bij enters, opsommingstekens, emoji's en dubbele spaties. */
function pieces(text: string): string[] {
  return text
    .replace(new RegExp(BULLETS.source, "gu"), "\n")
    .replace(/\t+/g, "\n")
    .replace(/(^|\s)[-*]\s*(?=\S)/g, "\n")
    .replace(/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic}|\ufe0f|[\u{1f3fb}-\u{1f3ff}])*/gu, "\n")
    .replace(/[\u{1f1e6}-\u{1f1ff}]{2}/gu, "\n")
    .replace(/ {2,}/g, "\n")
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);
}

/** "250g shoarma ½ rode ui 50g kaas" → drie losse regels. */
function splitOnQuantities(piece: string): string[] {
  const re = new RegExp(`\\s+(?=${QTY}\\s*[\\p{L}µ])`, "gu");
  const out: string[] = [];
  let last = 0;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(piece))) {
    const before = piece.slice(last, m.index);
    depth = (piece.slice(0, m.index).match(/\(/g)?.length ?? 0) - (piece.slice(0, m.index).match(/\)/g)?.length ?? 0);
    if (depth > 0 || NO_SPLIT_BEFORE.test(before.trim()) || before.trim().length < 2) continue;
    out.push(before);
    last = m.index;
  }
  out.push(piece.slice(last));
  return out.map((s) => s.trim()).filter(Boolean);
}

function cleanItem(s: string): string {
  return s
    .replace(/^[\s\-–—*:,.;]+/, "")
    .replace(/[\s,;:]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseIngredients(zone: string, numbered: boolean): string[] {
  let text = zone
    // tweede lijst ("Benodigdheden custard") en tussenkopjes ("Kruiden & smaakmakers:") worden nieuwe regels
    .replace(new RegExp(`(?<![\\p{L}])(?:${ING_WORDS.map(escape).join("|")})(?![\\p{L}])[^\\d\\n:]{0,30}:?`, "giu"), "\n")
    .replace(/(^|\s)\p{Lu}[^\d:\n.!?]{1,30}:(?=\s)/gu, "\n");
  if (numbered) text = text.replace(/(^|\s)\d{1,2}\s?[.)]\s+/g, "\n");
  const items: string[] = [];
  for (let p of pieces(text)) {
    // tussenkopjes als "Toppings:" of "Kruiden & smaakmakers:" weglaten
    p = p.replace(/^[^\d:]{1,35}:\s*/u, (h) => (/\d/.test(h) ? h : ""));
    // een zin als "We hope you like it!" is geen ingrediënt meer: daar stopt de lijst
    if (/[!?]|[.]\s+\p{Lu}/u.test(p) && items.length > 0) break;
    let parts = splitOnQuantities(p).flatMap((x) => x.split(START_WORDS));
    // "Cherry tomatoes Baby spinach Onion Garlic": losse woorden met een hoofdletter
    parts = parts.flatMap((x) => (!/\d/.test(x) && (x.match(/\p{Ll}\s+\p{Lu}/gu)?.length ?? 0) >= 3 ? x.split(/(?<=\p{Ll})\s+(?=\p{Lu})/u) : [x]));
    for (const part of parts) {
      const item = cleanItem(part);
      if (item.length >= 2 && item.length <= 140 && /\p{L}/u.test(item)) items.push(item);
    }
  }
  return items;
}

const JUNK_STEP = /^(nog vragen|vragen\?|volg |follow|link in bio|tag |save |bewaar dit|deel dit|selamat|smakelijk|eet smakelijk|enjoy!?$|let me know|laat het weten|\*|ad\b|advertentie|samenwerking)/i;

function parseSteps(zone: string): string[] {
  const marks = numberMarks(zone);
  let raw: string[];
  if (marks.length >= 2) {
    raw = marks.map((m, i) => zone.slice(m.index + m.len, marks[i + 1]?.index ?? zone.length));
  } else {
    // geen nummers: op zinnen knippen en korte zinnen samenvoegen
    raw = [];
    for (const p of pieces(zone)) {
      const sentences = p.split(/(?<=[.!])\s+(?=\p{Lu})/u);
      let cur = "";
      for (const s of sentences) {
        cur = cur ? `${cur} ${s}` : s;
        if (cur.length >= 70) {
          raw.push(cur);
          cur = "";
        }
      }
      if (cur) raw.push(cur);
    }
  }
  const steps: string[] = [];
  for (const r of raw) {
    // emoji's en opsommingstekens binnen een stap worden spaties
    const s = cleanItem(r.replace(/\p{Extended_Pictographic}|\ufe0f/gu, " ").replace(new RegExp(BULLETS.source, "gu"), " "));
    if (s.length < 3 || JUNK_STEP.test(s)) continue;
    steps.push(s);
  }
  // staartje als "Nog vragen? Hit me up" weghalen
  while (steps.length && /\?$/.test(steps[steps.length - 1]) && steps[steps.length - 1].length < 60) steps.pop();
  return steps;
}

function makeTitle(intro: string, label: string): string {
  const candidates = [intro, label.replace(/^[\s–—-]+/, "").replace(/\([^)]*\)/g, "")];
  for (const c of candidates) {
    const first = c
      .split(/\n|[|•]|(?<=[.!?])\s|\s{2,}|\p{Extended_Pictographic}/u)
      .map((s) => s.replace(/[\s:.!,–—-]+$/, "").replace(/^[\s:–—-]+/, "").trim())
      .find((s) => s.length >= 3);
    if (!first) continue;
    const f = first.replace(/[\u{1f1e6}-\u{1f1ff}]/gu, "").trim();
    let t = f.length > 90 ? `${f.slice(0, 90).replace(/\s+\S*$/, "")}…` : f;
    const letters = t.replace(/[^\p{L}]/gu, "");
    if (letters.length > 3 && letters === letters.toUpperCase()) t = t.charAt(0) + t.slice(1).toLowerCase();
    return t;
  }
  return "";
}

function findServings(text: string): number | null {
  const m = text.match(/(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\s*(?:personen|persoon|pers\.?|porties?|servings?|people|p)(?![\p{L}])/iu);
  if (m) return Number(m[1]) || null;
  if (/(?:^|\s)per persoon\s*:/i.test(text)) return 1;
  const s = text.match(/\bserves\s+(\d{1,2})/i);
  return s ? Number(s[1]) : null;
}

export function parseCaption(raw: string): CaptionRecipe {
  const text = cleanCaption(raw);
  const empty: CaptionRecipe = { title: "", description: "", ingredients: [], steps: [], servings: null };
  if (!text) return empty;

  const ingHead = findHeader(text, ING_WORDS);
  const stepHead = findHeader(text, STEP_WORDS, ingHead?.end ?? 0);
  const marks = numberMarks(text);
  const restarts = marks.filter((m) => m.n === 1);

  let ingStart = -1;
  let ingEnd = -1;
  let stepStart = -1;
  let numberedIngredients = false;
  let label = "";

  if (ingHead) {
    ingStart = ingHead.end;
    label = ingHead.label;
  }

  if (stepHead) {
    stepStart = stepHead.end;
    ingEnd = stepHead.start;
  } else {
    const after = ingStart >= 0 ? ingStart : 0;
    const laterRuns = restarts.filter((m) => m.index >= after);
    if (!ingHead && laterRuns.length >= 2) {
      // eerst een genummerde ingrediëntenlijst, daarna genummerde stappen
      ingStart = laterRuns[0].index;
      ingEnd = laterRuns[1].index;
      stepStart = laterRuns[1].index;
      numberedIngredients = true;
    } else if (laterRuns.length >= 1 && (ingHead || laterRuns[0].index > 0)) {
      stepStart = laterRuns[laterRuns.length - 1].index;
      ingEnd = stepStart;
    } else {
      const v = firstVerbSentence(text, after);
      if (v >= 0) {
        stepStart = v;
        ingEnd = v;
      }
    }
  }

  if (ingStart < 0) {
    // geen kopje: de ingrediënten beginnen bij de eerste hoeveelheid vóór de stappen
    const to = stepStart >= 0 ? stepStart : text.length;
    const q = firstQuantity(text, 0, to);
    if (q >= 0) ingStart = q;
  }
  if (ingEnd < 0 || ingEnd < ingStart) ingEnd = stepStart >= 0 && stepStart > ingStart ? stepStart : text.length;

  const introEnd = Math.min(...[ingHead?.start, ingStart, stepHead?.start, stepStart].filter((n): n is number => n !== undefined && n >= 0), text.length);
  const intro = text.slice(0, introEnd).trim();
  const ingredients = ingStart >= 0 ? parseIngredients(text.slice(ingStart, ingEnd), numberedIngredients) : [];
  const steps = stepStart >= 0 ? parseSteps(text.slice(stepStart)) : [];
  const title = makeTitle(intro, label);

  let description = intro;
  const titleAt = description.toLowerCase().indexOf(title.toLowerCase().replace(/…$/, ""));
  if (title && titleAt >= 0 && titleAt < 5) description = description.slice(titleAt + title.replace(/…$/, "").length);
  const junk = String.raw`[\s|:!.,\p{Extended_Pictographic}\p{So}\ufe0f\u{1f1e6}-\u{1f1ff}–—-]`;
  description = description
    .replace(new RegExp(`^${junk}*(?:(?:recept|recipe)(?![\\p{L}])${junk}*)?`, "iu"), "")
    .replace(new RegExp(`${junk}*(?:(?:recept|recipe)(?:\\s+(?:hieronder|below))?${junk}*)?$`, "iu"), "")
    .replace(/\s+/g, " ")
    .trim();
  if (description.length > 400) description = `${description.slice(0, 400).replace(/\s+\S*$/, "")}…`;

  return { title, description, ingredients, steps, servings: findServings(`${label} ${intro} ${text.slice(0, 600)}`) };
}
