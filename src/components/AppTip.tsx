"use client";

import Link from "next/link";
import { APP_LINK } from "@/lib/site";
import { Bietje } from "./bietje/Bietje";
import { useT } from "./I18nProvider";

/** Eén rustige tip over de app, onderaan een pagina. Nooit een pop-up, en hoogstens één per pagina. */
export function AppTip({ titel, tekst, className = "" }: { titel: string; tekst: string; className?: string }) {
  const t = useT();
  return (
    <aside aria-label={t("Tip over de app")} className={`no-print flex items-center gap-4 rounded-3xl bg-muted p-5 sm:gap-6 sm:px-7 ${className}`}>
      <div className="w-20 shrink-0 sm:w-28"><Bietje houding="wijs" /></div>
      <div className="min-w-0">
        <p className="font-serif text-2xl leading-tight">{titel}</p>
        <p className="mt-1.5 text-lg leading-snug">{tekst}</p>
        <Link href={APP_LINK || "/#app"} className="mt-1 inline-flex min-h-11 items-center text-lg font-bold text-primary underline underline-offset-4">{APP_LINK ? t("Haal de app") : t("Meer over de app")}</Link>
      </div>
    </aside>
  );
}
