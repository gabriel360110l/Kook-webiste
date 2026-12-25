import type { Metadata, Viewport } from "next";
import { SkipLink } from "@/components/SkipLink";
import { Atkinson_Hyperlegible_Next, Bagel_Fat_One } from "next/font/google";
import "./globals.css";
import { InlogPoort } from "@/components/InlogPoort";
import { BietjeTip } from "@/components/BietjeTip";
import { CookieNotice } from "@/components/CookieNotice";
import { TimerProvider } from "@/components/TimerProvider";
import { I18nProvider } from "@/components/I18nProvider";
import { getLocale, getTheme } from "@/lib/i18n-server";
import { THEME_COLORS } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

// Dezelfde letters als in de app. Bagel Fat One: ronde, dikke koppen. Atkinson Hyperlegible Next: tekst die je op armlengte in de keuken nog leest.
const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"], display: "swap", adjustFontFallback: false });
const display = Bagel_Fat_One({ variable: "--font-display", weight: "400", subsets: ["latin"], display: "swap" });


export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  const { light, dark } = THEME_COLORS;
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
    metadataBase: new URL(SITE_URL),
    title: en ? "Bietje — eat well every week, within your budget" : "Bietje — elke week lekker eten, binnen je budget",
    description: en
      ? "The app that plans your week with prices from your supermarket. On this site you find and save recipes."
      : "De app die je week plant met de prijzen van je supermarkt. Op deze site vind en bewaar je recepten.",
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
          <InlogPoort />
          <BietjeTip />
        </I18nProvider>
      </body>
    </html>
  );
}
