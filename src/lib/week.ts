import { intlLocale, type Locale } from "./i18n";

// Datums als "2026-11-19" (zonder tijd), gerekend in Nederlandse tijd.

export function todayNL(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(now);
}

function toDate(day: string) {
  return new Date(`${day}T00:00:00Z`);
}

export function addDays(day: string, n: number): string {
  const d = toDate(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function mondayOf(day: string): string {
  const dow = (toDate(day).getUTCDay() + 6) % 7; // maandag = 0
  return addDays(day, -dow);
}

export function isDay(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toDate(value).getTime());
}

export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function dayName(day: string, style: "long" | "short" = "long", locale: Locale = "nl") {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: style, timeZone: "UTC" }).format(toDate(day));
}

export function dayNumber(day: string, locale: Locale = "nl") {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: "UTC" }).format(toDate(day)).replace(".", "");
}

export function weekLabel(monday: string, locale: Locale = "nl") {
  const end = addDays(monday, 6);
  const f = (d: string, month: boolean) =>
    new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", ...(month ? { month: "short" } : {}), timeZone: "UTC" }).format(toDate(d)).replace(".", "");
  const sameMonth = monday.slice(5, 7) === end.slice(5, 7);
  return `${f(monday, !sameMonth)} – ${f(end, true)}`;
}
