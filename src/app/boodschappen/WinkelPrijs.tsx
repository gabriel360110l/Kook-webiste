"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useT } from "@/components/I18nProvider";
import { Prijskaartje } from "@/components/Prijskaartje";
import { vergelijkLijst, type LijstPrijs } from "@/lib/budget/lijst";
import { euro } from "@/lib/budget/reken";
import { WINKELS, winkelNaam, type WinkelId } from "@/lib/budget/types";
import { APP_LINK } from "@/lib/site";
import type { ShoppingItem } from "@/lib/shopping";

/** Wat je lijst kost bij jouw winkel. Winkels naast elkaar zetten hoort bij de app. */
export function WinkelPrijs({ items, prijs, winkel, onWinkel }: { items: ShoppingItem[]; prijs: LijstPrijs | null; winkel: WinkelId | null; onWinkel: (w: WinkelId) => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const kop = useRef<HTMLHeadingElement>(null);
  // Kennen we van niets op de lijst een prijs, dan heeft een winkel kiezen geen zin.
  const bekend = useMemo(() => vergelijkLijst(items)[0].prijs > 0, [items]);
  if (!bekend) return null;
  const zonder = prijs ? items.filter((i) => !i.checked && !prijs.rijen.has(i.id)).length : 0;
  const kiezen = open || !winkel;

  return (
    <section aria-labelledby="prijs-kop" className="mt-6 rounded-3xl bg-panel p-5 text-on-panel">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="min-w-0 flex-1 basis-40">
          <h2 id="prijs-kop" ref={kop} tabIndex={-1} className="scroll-mt-24 font-serif text-2xl font-bold leading-tight">{winkel ? t("Nog te betalen bij {winkel}", { winkel: winkelNaam(winkel) }) : t("Waar doe je boodschappen?")}</h2>
          {!winkel && <p className="mt-1">{t("Dan zetten we de prijs erbij.")}</p>}
        </div>
        {prijs && <Prijskaartje bedrag={prijs.open} tel className="text-5xl" />}
      </div>
      {prijs && (prijs.mandje > 0 || zonder > 0) && (
        <p className="mt-2">
          {prijs.mandje > 0 && <>{t("In je mandje ligt al ongeveer € {n}.", { n: euro(prijs.mandje) })} </>}
          {zonder > 0 && t(zonder === 1 ? "Van {n} ding weten we de prijs niet." : "Van {n} dingen weten we de prijs niet.", { n: zonder })}
        </p>
      )}
      {winkel && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">
          {t("Andere winkel kiezen")} <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
      {kiezen && (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {WINKELS.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                aria-pressed={w.id === winkel}
                onClick={() => {
                  onWinkel(w.id);
                  setOpen(false);
                  // De knoppen klappen dicht, dus zet de focus op de nieuwe prijs.
                  requestAnimationFrame(() => kop.current?.focus());
                }}
                className={`min-h-13 w-full rounded-xl px-4 py-2.5 text-lg font-bold leading-tight transition-colors ${w.id === winkel ? "bg-receipt text-on-receipt" : "bg-on-panel/10 hover:bg-on-panel/15"}`}
              >
                {winkelNaam(w.id)}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Link href={APP_LINK || "/#app"} className="mt-1 flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">{t("Vergelijk alle winkels in de app")}</Link>
    </section>
  );
}
