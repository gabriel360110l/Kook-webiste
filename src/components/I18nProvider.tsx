"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT, type Locale, type T, type Theme } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("nl");
const ThemeContext = createContext<Theme>("system");

export function I18nProvider({ locale, theme, children }: { locale: Locale; theme: Theme; children: React.ReactNode }) {
  return (
    <LocaleContext.Provider value={locale}>
      <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
    </LocaleContext.Provider>
  );
}

/** Het thema zoals de server het uit de cookie las. */
export function useSavedTheme() {
  return useContext(ThemeContext);
}

export function useLocale() {
  return useContext(LocaleContext);
}

/** Vertaalfunctie voor client-componenten: t("Opslaan") wordt "Save" in het Engels. */
export function useT(): T {
  const locale = useLocale();
  return useMemo(() => makeT(locale), [locale]);
}
export type { T } from "@/lib/i18n";
