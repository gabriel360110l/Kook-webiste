import type { Locale } from "./i18n";

export function formatMinutes(min: number | null | undefined, locale: Locale = "nl"): string {
  if (!min) return "";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (locale === "en") return m ? `${h} h ${m} min` : `${h} h`;
  return m ? `${h} u ${m} min` : `${h} uur`;
}

export function totalMinutes(prep: number | null, cook: number | null): number | null {
  const t = (prep ?? 0) + (cook ?? 0);
  return t > 0 ? t : null;
}
