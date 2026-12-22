"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { useT } from "@/components/I18nProvider";
import { winkelNaam, type Gerecht, type Voorkeuren } from "@/lib/budget/types";

/** Kort moment tussen de vragen en je week: foto's schuiven voorbij, drie dingen worden afgevinkt. */
export function Zoeken({ v, gerechten, onKlaar }: { v: Voorkeuren; gerechten: Gerecht[]; onKlaar: () => void }) {
  const t = useT();
  const [stap, setStap] = useState(0);
  useEffect(() => {
    const stil = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = stil ? 250 : 750;
    const ids = [1, 2, 3].map((n) => window.setTimeout(() => setStap(n), n * ms));
    ids.push(window.setTimeout(onKlaar, ms * 3 + 350));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const fotos = gerechten.filter((g) => g.foto.startsWith("/")).map((g) => g.foto);
  const regels = [t("Gerechten zoeken die bij je passen"), t("Prijzen van {winkel} erbij pakken", { winkel: winkelNaam(v.winkel) }), t("Uitrekenen wat je samen kunt gebruiken")];
  return (
    <div className="fixed inset-0 z-[80] flex flex-col justify-center gap-10 overflow-hidden bg-panel text-on-panel" role="status">
      <div aria-hidden="true" className="grid gap-3">
        {[0, 1].map((r) => {
          const rij = fotos.slice(r * 9, r * 9 + 9);
          return (
            <div key={r} className={`schuif-rij flex w-max gap-3 ${r ? "schuif-rij-terug" : ""}`}>
              {[...rij, ...rij].map((f, i) => (
                 
                <img key={i} src={f} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} className="h-32 w-40 rounded-xl object-cover sm:h-40 sm:w-52" />
              ))}
            </div>
          );
        })}
      </div>
      <div className="mx-auto w-full max-w-md px-5">
        <h1 className="font-serif text-4xl font-bold">{t("We vullen je week")}</h1>
        <ul className="mt-5 grid gap-3">
          {regels.map((r, i) => (
            <li key={r} className={`flex items-center gap-3 text-lg transition-opacity ${stap >= i ? "" : "opacity-60"}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${stap > i ? "bg-tag text-on-tag" : "border-2 border-on-panel/50"}`}>
                {stap > i && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /></motion.span>}
              </span>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
