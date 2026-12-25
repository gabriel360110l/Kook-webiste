import { videoPlatform } from "./video";

// De site kan bewust iets minder dan de gratis app (kook_app/src/lib/plan.ts: 2 weken per maand, eerst 5 video's en daarna 1 per week).

/** Zoveel weken laat je op de site per maand vullen. Dezelfde week opnieuw doen mag altijd. */
export const WEKEN_PER_MAAND = 1;
/** Zoveel recepten uit een video bewaar je op de site per zeven dagen. */
export const VIDEOS_PER_WEEK = 1;

export const WEEK_KEY = "bietje-week-gevuld";
/** De week die je deze maand liet vullen: in welke maand dat was, en welke week (maandag). */
export type GevuldeWeek = { maand: string; maandag: string };

export function leesGevuld(raw: string | null): GevuldeWeek | null {
  try {
    const g = JSON.parse(raw ?? "null");
    return /^\d{4}-\d{2}$/.test(g?.maand) && /^\d{4}-\d{2}-\d{2}$/.test(g?.maandag) ? { maand: g.maand, maandag: g.maandag } : null;
  } catch {
    return null;
  }
}

/** Mag deze week gevuld worden? */
export const magVullen = (g: GevuldeWeek | null, maandag: string, vandaag: string) => !g || g.maand !== vandaag.slice(0, 7) || g.maandag === maandag;

/** Is er deze maand niets meer te vullen? Dat is zo als je gevulde week al voorbij is. */
export const wekenOp = (g: GevuldeWeek | null, dezeMaandag: string, vandaag: string) => !!g && !magVullen(g, "", vandaag) && g.maandag < dezeMaandag;

/** Vanaf wanneer we de bewaarde video's tellen. */
export const videoGrens = (nu = Date.now()) => new Date(nu - 7 * 86_400_000).toISOString();

export function videosOp(links: string[]): boolean {
  return links.filter((l) => (videoPlatform(l) ?? "other") !== "other").length >= VIDEOS_PER_WEEK;
}
