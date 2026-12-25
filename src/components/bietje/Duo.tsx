"use client";

import { useEffect, useRef, useState } from "react";
import type { Houding } from "@/lib/bietje/beweging";
import { Bietje } from "./Bietje";

const SNEL = 48;

/** Typt tekst uit, twee letters per keer. De ruimte staat al vast, dus er verspringt niets. */
function useTypen(tekst: string) {
  const praat = useRef(false);
  const [n, zetN] = useState(tekst.length);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      zetN(tekst.length);
      return;
    }
    let i = 0;
    zetN(0);
    praat.current = true;
    const klok = setInterval(() => {
      i += 2;
      zetN(i);
      if (i >= tekst.length) {
        clearInterval(klok);
        praat.current = false;
      }
    }, SNEL);
    return () => {
      clearInterval(klok);
      praat.current = false;
    };
  }, [tekst]);
  return { n, praat };
}

/**
 * Bietje met een tekstballon. Tik op Bietje en je krijgt de volgende zin uit `zinnen`.
 * `kant` zegt waar de ballon staat. Met `boven` staat hij op een breed scherm boven Bietje.
 */
export function Duo({ zinnen, houding, label, kant = "rechts", wit = false, boven = false, breedte = "w-28", className = "" }: { zinnen: string[]; houding: Houding; label: string; kant?: "links" | "rechts"; wit?: boolean; boven?: boolean; breedte?: string; className?: string }) {
  const [tikken, zetTikken] = useState(0);
  const tekst = zinnen[tikken % zinnen.length];
  const { n, praat } = useTypen(tekst);
  const links = kant === "links";
  const kleur = wit ? "bg-receipt text-on-receipt" : "bg-muted text-foreground";
  return (
    <div className={`flex items-center gap-4 ${links ? "" : "flex-row-reverse justify-end"} ${boven ? "md:flex-col" : ""} ${className}`}>
      <p className={`relative min-w-0 flex-1 rounded-3xl ${boven ? "md:max-w-60 md:flex-none" : ""} px-4 py-3 text-lg font-semibold leading-snug ${kleur}`}>
        <span className="sr-only" aria-live="polite">{tekst}</span>
        <span aria-hidden="true">
          {tekst.slice(0, n)}
          <span className="opacity-0">{tekst.slice(n)}</span>
        </span>
        <svg viewBox="0 0 13 18" aria-hidden="true" className={`absolute top-1/2 h-[18px] w-[13px] -translate-y-1/2 ${links ? "-right-3" : "-left-3 -scale-x-100"} ${boven ? "md:-bottom-3.5 md:right-1/2 md:top-auto md:translate-x-1/2 md:translate-y-0 md:rotate-90" : ""} ${wit ? "text-receipt" : "text-muted"}`}>
          <path d="M0 0L13 10.8L0 18Z" fill="currentColor" />
        </svg>
      </p>
      <button type="button" onClick={() => zetTikken((x) => x + 1)} aria-label={label} className={`shrink-0 rounded-3xl ${breedte}`}>
        <Bietje houding={houding} praat={praat} kietels={tikken} />
      </button>
    </div>
  );
}
