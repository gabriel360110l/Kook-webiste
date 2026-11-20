import type { Metadata, Viewport } from "next";
import { SkipLink } from "@/components/SkipLink";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { CookieNotice } from "@/components/CookieNotice";
import { TimerProvider } from "@/components/TimerProvider";

// Bricolage Grotesque: eigenwijze, smalle koppen. Atkinson Hyperlegible Next: tekst die je op armlengte in de keuken nog leest.
const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"], display: "swap", adjustFontFallback: false });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], axes: ["opsz", "wdth"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#121714" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Kookboek — jouw recepten op één plek",
  description:
    "Bewaar je kook- en bakrecepten overzichtelijk. Importeer recepten via een link of bewaar TikTok-video's.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl">
      <body className={`${body.variable} ${display.variable} antialiased min-h-screen`}>
        <SkipLink />
        <TimerProvider>{children}</TimerProvider>
        <CookieNotice />
      </body>
    </html>
  );
}
