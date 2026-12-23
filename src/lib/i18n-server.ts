import type { Metadata } from "next";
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
export function titleFor(nl: string, pad?: string) {
  return async (): Promise<Metadata> => ({ title: `${(await getT())(nl)} — Kookboek`, alternates: pad ? { canonical: pad } : undefined });
}

export const DEELPLAATJE = { url: "/images/delen.jpg", width: 1200, height: 630 };

/** Titel, beschrijving en plaatje voor een openbare pagina: voor Google, en voor als iemand de link deelt. */
export function paginaInfo({ titel, tekst, pad, plaatje = DEELPLAATJE }: { titel: string; tekst: string; pad: string; plaatje?: { url: string; width?: number; height?: number } }): Metadata {
  return {
    title: titel,
    description: tekst,
    alternates: { canonical: pad },
    openGraph: { title: titel, description: tekst, url: pad, siteName: "Kookboek", type: "website", images: [plaatje] },
    twitter: { card: "summary_large_image", title: titel, description: tekst },
  };
}
