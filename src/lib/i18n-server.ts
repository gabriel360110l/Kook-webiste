import { cookies } from "next/headers";
import { LOCALE_COOKIE, THEME_COOKIE, makeT, parseLocale, parseTheme } from "./i18n";

export async function getLocale() {
  return parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}

export async function getTheme() {
  return parseTheme((await cookies()).get(THEME_COOKIE)?.value);
}

export async function getT() {
  return makeT(await getLocale());
}

/** Paginatitel in de gekozen taal: `export const generateMetadata = titleFor("Boodschappen");` */
export function titleFor(nl: string) {
  return async () => ({ title: `${(await getT())(nl)} — Kookboek` });
}
