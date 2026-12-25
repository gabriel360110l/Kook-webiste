import { EN } from "./i18n-en";

// Twee talen. De Nederlandse tekst staat gewoon in de code en is meteen de sleutel;
// in i18n-en.ts staat per zin de Engelse vertaling. Ontbreekt een vertaling, dan zie je het Nederlands.
export type Locale = "nl" | "en";
export const LOCALES: Locale[] = ["nl", "en"];
export const LOCALE_COOKIE = "taal";

export type Vars = Record<string, string | number>;
export type T = (nl: string, vars?: Vars) => string;

export function parseLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "nl";
}

function fill(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function translate(locale: Locale, nl: string, vars?: Vars): string {
  const text = locale === "en" ? (EN[nl] ?? nl) : nl;
  return fill(text, vars);
}

export function makeT(locale: Locale): T {
  return (nl, vars) => translate(locale, nl, vars);
}

/** Taalcode voor datums en getallen (Intl). */
export function intlLocale(locale: Locale) {
  return locale === "en" ? "en-GB" : "nl-NL";
}

/** Thema: volg het apparaat, of kies zelf licht of donker. */
export type Theme = "system" | "light" | "dark";
export const THEME_COOKIE = "thema";

export function parseTheme(value: string | null | undefined): Theme {
  return value === "light" || value === "dark" ? value : "system";
}

/** Een jaar onthouden; alleen een voorkeur, geen tracking. */
export function preferenceCookie(name: string, value: string) {
  return `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}

/** Kleur van de adresbalk op telefoons, gelijk aan --background in globals.css. */
export const THEME_COLORS = { light: "#ffffff", dark: "#1d0a14" };
