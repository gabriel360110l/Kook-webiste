import type { Metadata, Viewport } from "next";
import { SkipLink } from "@/components/SkipLink";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { CookieNotice } from "@/components/CookieNotice";
import { TimerProvider } from "@/components/TimerProvider";
import { I18nProvider } from "@/components/I18nProvider";
import { getLocale, getTheme } from "@/lib/i18n-server";

// Bricolage Grotesque: eigenwijze, smalle koppen. Atkinson Hyperlegible Next: tekst die je op armlengte in de keuken nog leest.
const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"], display: "swap", adjustFontFallback: false });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], axes: ["opsz", "wdth"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  const light = "#f4f5f0";
  const dark = "#121714";
  if (theme !== "system") return { themeColor: theme === "dark" ? dark : light };
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: light },
      { media: "(prefers-color-scheme: dark)", color: dark },
    ],
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getLocale()) === "en";
  return {
    metadataBase: new URL(siteUrl),
    title: en ? "Kookboek — all your recipes in one place" : "Kookboek — jouw recepten op één plek",
    description: en
      ? "Keep your cooking and baking recipes tidy. Import recipes from a link or save TikTok videos."
      : "Bewaar je kook- en bakrecepten overzichtelijk. Importeer recepten via een link of bewaar TikTok-video's.",
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <html lang={locale} data-theme={theme === "system" ? undefined : theme}>
      <body className={`${body.variable} ${display.variable} antialiased min-h-screen`}>
        <I18nProvider locale={locale} theme={theme}>
          <SkipLink />
          <TimerProvider>{children}</TimerProvider>
          <CookieNotice />
        </I18nProvider>
      </body>
    </html>
  );
}
