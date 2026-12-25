"use client";

import Link from "next/link";
import { useMemo } from "react";
import { maakGerecht } from "@/lib/budget/gerecht";
import { PRIJS_DATUM } from "@/lib/budget/producten";
import { vergelijk } from "@/lib/budget/reken";
import { winkelNaam } from "@/lib/budget/types";
import { APP_LINK } from "@/lib/site";
import type { Ingredient } from "@/lib/types";
import { useLocale, useT } from "./I18nProvider";
import { Prijskaartje } from "./Prijskaartje";

/** Wat dit gerecht kost bij de goedkoopste supermarkt. Winkels naast elkaar zetten hoort bij de app. Kennen we een ingrediënt niet, dan staat er niets: liever geen prijs dan een foute prijs. */
export default function Kosten({ ingredients, servings, personen }: { ingredients: Ingredient[]; servings: number | null; personen: number }) {
  const t = useT();
  const locale = useLocale();
  const gerecht = useMemo(() => maakGerecht({ id: "", titel: "", foto: "", minuten: null, porties: servings, ingredienten: ingredients, stappen: [] }), [ingredients, servings]);
  const winkel = useMemo(() => (gerecht ? vergelijk([gerecht], personen)[0] : null), [gerecht, personen]);
  if (!winkel) return null;
  return (
    <section className="mt-10 lg:mt-5 lg:rounded-3xl lg:bg-muted lg:p-6">
      <h2 className="font-serif text-2xl font-semibold [overflow-wrap:anywhere]">{personen === 1 ? t("Wat kost het voor 1 persoon?") : t("Wat kost het voor {n} personen?", { n: personen })}</h2>
      <p className="mt-3 flex items-center justify-between gap-4 text-lg">
        <span>{t("Het goedkoopst bij {winkel}", { winkel: winkelNaam(winkel.winkel) })}</span>
        <Prijskaartje bedrag={winkel.prijs} className="text-3xl" />
      </p>
      <p className="mt-2 text-[15px] text-muted-foreground">
        {t("Als je alles nog moet kopen, in hele verpakkingen. Schatting met prijzen van {datum}.", {
          datum: new Date(`${PRIJS_DATUM}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", year: "numeric" }),
        })}
      </p>
      <Link href={APP_LINK || "/#app"} className="no-print mt-1 inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-4">{t("Vergelijk alle winkels in de app")}</Link>
    </section>
  );
}
