import { isDay } from "../week";
import { MAX_BUDGET, MAX_PERSONEN, MIN_BUDGET, STANDAARD, WINKELS, type Voorkeuren, type WinkelId } from "./types";

/** Voorkeuren (ook allergieën) blijven op je eigen apparaat en gaan niet naar de server. */
export const VOORKEUREN_KEY = "kookboek-week";

export interface Bewaard {
  voorkeuren: Voorkeuren;
  week: BewaardeWeek | null;
}

export interface BewaardeWeek {
  /** Maandag van de week waarvoor dit menu is, zoals "2026-12-21". */
  maandag: string;
  /** Dagen waarop je kookt, maandag = 0. */
  dagen: number[];
  /** Id's van de gekozen gerechten, op volgorde. */
  gerechten: string[];
  vast: string[];
}

/** Voor Vul mijn week en de boodschappenlijst samen, zodat je je winkel maar één keer kiest. */
export function leesWinkel(): WinkelId | null {
  try {
    return leesBewaard(localStorage.getItem(VOORKEUREN_KEY))?.voorkeuren.winkel ?? null;
  } catch {
    return null;
  }
}

export function bewaarWinkel(winkel: WinkelId) {
  try {
    const b = leesBewaard(localStorage.getItem(VOORKEUREN_KEY));
    localStorage.setItem(VOORKEUREN_KEY, JSON.stringify({ voorkeuren: { ...(b?.voorkeuren ?? STANDAARD), winkel }, week: b?.week ?? null } satisfies Bewaard));
  } catch {
    /* geen opslag */
  }
}

const lijst = <T extends string>(v: unknown, mag: readonly T[], anders: T[]): T[] => (Array.isArray(v) ? mag.filter((x) => v.includes(x)) : anders);
const getal = (v: unknown, min: number, max: number, anders: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : anders);

/** Leest wat er in localStorage staat; alles wat niet klopt wordt de standaard. */
export function leesBewaard(raw: string | null): Bewaard | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as { voorkeuren?: Record<string, unknown>; week?: Record<string, unknown> | null };
    const v = o?.voorkeuren;
    if (!v || typeof v !== "object") return null;
    const dagenVan = (x: unknown) => (Array.isArray(x) ? [0, 1, 2, 3, 4, 5, 6].filter((d) => x.includes(d)) : []);
    const dagen = dagenVan(v.dagen);
    const w = o.week;
    const weekDagen = dagenVan(w?.dagen);
    const teksten = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === "string").slice(0, 14) : []);
    return {
      voorkeuren: {
        winkel: WINKELS.find((w) => w.id === v.winkel)?.id ?? STANDAARD.winkel,
        dagen: dagen.length ? dagen : STANDAARD.dagen,
        vooruit: v.vooruit === true,
        personen: getal(v.personen, 1, MAX_PERSONEN, STANDAARD.personen),
        dieet: (["alles", "pesco", "vega", "vegan"] as const).find((d) => d === v.dieet) ?? "alles",
        zonder: lijst(v.zonder, ["gluten", "melk", "noten", "ei", "schaaldieren", "sesam", "soja"] as const, []),
        soorten: lijst(v.soorten, ["rund", "kip", "varken", "vis"] as const, STANDAARD.soorten),
        apparaten: lijst(v.apparaten, ["kookplaat", "oven", "blender"] as const, STANDAARD.apparaten),
        budget: getal(v.budget, MIN_BUDGET, MAX_BUDGET, STANDAARD.budget),
      },
      week: w && isDay(w.maandag) && weekDagen.length ? { maandag: w.maandag, dagen: weekDagen, gerechten: teksten(w.gerechten), vast: teksten(w.vast) } : null,
    };
  } catch {
    return null;
  }
}
