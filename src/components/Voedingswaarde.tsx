"use client";

import { useMemo } from "react";
import { voedingPerPortie } from "@/lib/budget/gerecht";
import type { Ingredient } from "@/lib/types";
import { useT } from "./I18nProvider";

/** Schatting per persoon. Kennen we een ingrediënt niet, dan staat er niets: liever geen getal dan een fout getal. */
export default function Voedingswaarde({ ingredients, servings }: { ingredients: Ingredient[]; servings: number | null }) {
  const t = useT();
  const v = useMemo(() => voedingPerPortie(ingredients, servings), [ingredients, servings]);
  if (!v) return null;
  const rijen: [string, string][] = [
    [t("Energie"), `${v.kcal} kcal`],
    [t("Eiwit"), `${v.eiwit} g`],
    [t("Koolhydraten"), `${v.koolhydraten} g`],
    [t("Vet"), `${v.vet} g`],
  ];
  return (
    <section className="mt-5 rounded-3xl border border-border bg-card p-6">
      <h2 className="font-serif text-2xl font-semibold hyphens-auto [overflow-wrap:anywhere]">{t("Voedingswaarde per persoon")}</h2>
      <dl className="mt-3 divide-y divide-border/70">
        {rijen.map(([naam, waarde]) => (
          <div key={naam} className="flex justify-between gap-4 py-2.5">
            <dt>{naam}</dt>
            <dd className="font-semibold tabular-nums">{waarde}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[15px] text-muted-foreground">{t("Dit is een schatting, uitgerekend met de ingrediënten in dit recept.")}</p>
    </section>
  );
}
