"use client";

import { useMemo } from "react";
import { maakGerecht } from "@/lib/budget/gerecht";
import { PRIJS_DATUM } from "@/lib/budget/producten";
import { euro, vergelijk } from "@/lib/budget/reken";
import { winkelNaam } from "@/lib/budget/types";
import type { Ingredient } from "@/lib/types";
import { useLocale, useT } from "./I18nProvider";
import { Prijskaartje } from "./Prijskaartje";

/** Wat dit gerecht kost bij vier supermarkten. Kennen we een ingrediënt niet, dan staat er niets: liever geen prijs dan een foute prijs. */
export default function Kosten({ ingredients, servings, personen }: { ingredients: Ingredient[]; servings: number | null; personen: number }) {
  const t = useT();
  const locale = useLocale();
  const gerecht = useMemo(() => maakGerecht({ id: "", titel: "", foto: "", minuten: null, porties: servings, ingredienten: ingredients, stappen: [] }), [ingredients, servings]);
  const winkels = useMemo(() => (gerecht ? vergelijk([gerecht], personen) : []), [gerecht, personen]);
  if (!gerecht) return null;
  return (
    <section className="mt-5 rounded-3xl border border-border bg-card p-6">
      <h2 className="font-serif text-2xl font-semibold [overflow-wrap:anywhere]">{personen === 1 ? t("Wat kost het voor 1 persoon?") : t("Wat kost het voor {n} personen?", { n: personen })}</h2>
      <dl className="mt-3 divide-y divide-border/70">
        {winkels.map((w, i) => (
          <div key={w.winkel} className="flex min-h-12 items-center justify-between gap-4 py-2">
            <dt className={i === 0 ? "font-semibold" : ""}>{winkelNaam(w.winkel)}</dt>
            <dd className="font-semibold tabular-nums">{i === 0 ? <Prijskaartje bedrag={w.prijs} className="text-2xl" /> : `€\u00a0${euro(w.prijs)}`}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[15px] text-muted-foreground">
        {t("Als je alles nog moet kopen, in hele verpakkingen. Schatting met prijzen van {datum}.", {
          datum: new Date(`${PRIJS_DATUM}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", year: "numeric" }),
        })}
      </p>
    </section>
  );
}
