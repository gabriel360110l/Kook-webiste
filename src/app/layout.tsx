import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { CookieNotice } from "@/components/CookieNotice";

// Fraunces: warme, zachte serif voor koppen (as SOFT maakt de letters ronder). Figtree: vriendelijk en goed leesbaar.
const body = Figtree({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const display = Fraunces({ variable: "--font-display", subsets: ["latin"], axes: ["SOFT", "opsz"], style: ["normal", "italic"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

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
        {children}
        <CookieNotice />
      </body>
    </html>
  );
}
