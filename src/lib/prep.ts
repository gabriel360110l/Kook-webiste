import { findDurations } from "./timers";

/** Iets wat je vóór stap 1 al moet doen of weten, zoals de oven voorverwarmen. */
export type PrepTask = {
  kind: "oven" | "wachten" | "water" | "kamertemperatuur" | "bakvorm";
  text: string;
  /** Stap (vanaf 0) waar het uit komt. */
  step: number;
  /** Voorstel voor een timer, in seconden. */
  timer?: { label: string; seconds: number };
  /** Losse gegevens, zodat de tekst ook in een andere taal gemaakt kan worden. */
  temp?: number | null;
  fan?: boolean;
  wait?: string;
  overnight?: boolean;
};

const OVEN = /\boven\b|ovenschaal|preheat|voorverwarm/i;
const PREHEAT = /voorverwarm|verwarm\s+(?:de\s+)?oven\s+(?:\S+\s+){0,4}voor\b|preheat/i;
const CELSIUS = /(\d{2,3})\s*(?:°\s*C?|℃|graden)(?!\s*F)/i;
const FAHRENHEIT = /(\d{3})\s*°?\s*F\b/;
const FAN = /hetelucht|heteluchtoven|\bfan\b|convection/i;

/** Oventemperatuur in °C uit een stap, of null. Fahrenheit wordt omgerekend. */
export function ovenTemperature(text: string): number | null {
  const f = text.match(FAHRENHEIT);
  if (f) return Math.round(((Number(f[1]) - 32) * 5) / 9 / 5) * 5;
  const c = text.match(CELSIUS);
  if (c) {
    const n = Number(c[1]);
    if (n >= 50 && n <= 300) return n;
  }
  return null;
}

const WAIT = /marine(?:er|ren)|laten\s+(?:weken|rijzen|rusten|opstijven|afkoelen)|laat\s+(?:\S+\s+){0,6}(?:weken|rijzen|rusten|opstijven|marineren)|een nacht|nachtje|overnacht|overnight|marinate|soak|let (?:it )?(?:rise|rest|chill)|refrigerate|in de koelkast/i;
const WATER = /water\s+(?:\S+\s+){0,3}aan de kook|kokend(?:e)?\s+(?:gezouten\s+)?water|pan\s+(?:met\s+)?(?:gezouten\s+)?water|kook\s+de\s+(?:pasta|spaghetti|macaroni|penne|noedels|aardappel)|bring\s+(?:\S+\s+){0,4}water\s+(?:\S+\s+){0,2}boil|boiling\s+(?:salted\s+)?water/i;
const ROOM = /kamertemperatuur|zachte\s+boter|boter\s+(?:\S+\s+){0,2}zacht|room temperature|softened/i;
const TIN = /(?:vet|beboter)\s+(?:\S+\s+){0,4}(?:in|vorm|blik)\b|bekleed\s+(?:\S+\s+){0,4}bakpapier|bakpapier\s+(?:\S+\s+){0,3}(?:bakplaat|vorm|blik)|grease|line\s+(?:\S+\s+){0,3}(?:pan|tin|tray|sheet)/i;

const MIN_WAIT = 30 * 60;

/**
 * Zoekt in alle stappen naar dingen die je beter vooraf doet: oven voorverwarmen,
 * water opzetten, boter uit de koelkast, bakvorm klaarmaken, en lange wachttijden.
 */
export function findPrepTasks(steps: string[]): PrepTask[] {
  const tasks: PrepTask[] = [];
  const has = (kind: PrepTask["kind"]) => tasks.some((t) => t.kind === kind);

  // Oven: liefst de stap waarin staat "verwarm voor", anders de eerste stap met oven + temperatuur.
  const ovenSteps = steps.map((s, i) => ({ s, i })).filter(({ s }) => OVEN.test(s) || (/\b(?:bak|bake)/i.test(s) && !/\bpan\b|koekenpan|wok/i.test(s) && ovenTemperature(s) !== null));
  const pick = ovenSteps.find(({ s }) => PREHEAT.test(s)) ?? ovenSteps.find(({ s }) => ovenTemperature(s) !== null);
  if (pick) {
    const temp = ovenTemperature(pick.s) ?? ovenSteps.map(({ s }) => ovenTemperature(s)).find((t) => t !== null) ?? null;
    const fan = FAN.test(pick.s) ? " (hetelucht)" : "";
    tasks.push({
      kind: "oven",
      text: temp ? `Verwarm de oven voor op ${temp} °C${fan}` : `Verwarm de oven voor${fan}`,
      step: pick.i,
      timer: { label: "Oven voorverwarmen", seconds: 10 * 60 },
      temp,
      fan: !!fan,
    });
  }

  steps.forEach((s, i) => {
    if (!has("wachten") && WAIT.test(s)) {
      const longest = findDurations(s).sort((a, b) => b.seconds - a.seconds)[0];
      const overnight = /een nacht|nachtje|overnacht|overnight/i.test(s);
      if (overnight || (longest && longest.seconds >= MIN_WAIT)) {
        tasks.push({
          kind: "wachten",
          text: overnight
            ? `Let op: in stap ${i + 1} moet het een nacht wachten`
            : `Let op: in stap ${i + 1} moet het ${longest.label} wachten`,
          step: i,
          overnight,
          wait: overnight ? undefined : longest.label,
        });
      }
    }
    if (!has("water") && WATER.test(s)) tasks.push({ kind: "water", text: "Zet een grote pan water op het vuur", step: i });
    if (!has("kamertemperatuur") && ROOM.test(s)) tasks.push({ kind: "kamertemperatuur", text: "Haal boter en eieren alvast uit de koelkast", step: i });
    if (!has("bakvorm") && TIN.test(s)) tasks.push({ kind: "bakvorm", text: "Vet de bakvorm in of leg er bakpapier in", step: i });
  });

  const order: PrepTask["kind"][] = ["wachten", "oven", "kamertemperatuur", "water", "bakvorm"];
  return tasks.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}
