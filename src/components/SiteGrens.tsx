"use client";

import Link from "next/link";
import { Clock3, Smartphone } from "lucide-react";
import { APP_LINK } from "@/lib/site";
import { Bietje } from "./bietje/Bietje";
import { useT } from "./I18nProvider";

/** Wat je op de site mocht doen is op. Bietje vertelt wat er in de app kan, en `children` is wat je hier nog wel kunt. */
export function SiteGrens({ kop: Kop = "h2", titel, tekst, children }: { kop?: "h1" | "h2"; titel: string; tekst: string; children?: React.ReactNode }) {
  const t = useT();
  return (
    <section className="flex flex-col items-center gap-x-8 gap-y-2 rounded-3xl bg-muted px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
      <div className="w-32 shrink-0 sm:w-40"><Bietje houding="wijs" /></div>
      <div className="min-w-0">
        <Kop className="font-serif text-3xl leading-tight">{titel}</Kop>
        <p className="mt-2 text-lg">{tekst}</p>
        <div className="mt-5 flex flex-col gap-x-3 gap-y-2 sm:flex-row sm:flex-wrap">
          <Link href={APP_LINK || "/#app"} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-tag px-5 text-lg font-bold text-on-tag transition hover:brightness-95">
            {APP_LINK ? <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" /> : <Clock3 className="h-5 w-5 shrink-0" aria-hidden="true" />} {APP_LINK ? t("Haal de app") : t("Binnenkort in Google Play")}
          </Link>
          {children}
        </div>
      </div>
    </section>
  );
}
