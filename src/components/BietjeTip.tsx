"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock3, Smartphone, X } from "lucide-react";
import { isTijdVoorTip, leesTips, naTip, plekVan, TIPS, TIPS_KEY, type Plek, type TipStand } from "@/lib/app-tips";
import type { T } from "@/lib/i18n";
import { APP_LINK } from "@/lib/site";
import { heeftSessie } from "@/lib/toegang";
import { todayNL } from "@/lib/week";
import { Bietje } from "./bietje/Bietje";
import { useT } from "./I18nProvider";

/** Per plek een tip die past bij wat je daar doet. */
const zinnen = (t: T): Record<Plek, string[]> => ({
  recept: [t("In de app kook ik met je mee. De timers lopen door, ook met je scherm uit."), t("In de app zet ik dit soort gerechten zo in je week.")],
  mijn: [t("Deze recepten staan ook in de app. Handig in de keuken."), t("In de app deel je je gerechten met je vrienden.")],
  ontdek: [t("Lastig kiezen? In de app kies ik een hele week voor je, binnen je budget."), t("In de app zoek ik gerechten bij wat jij lust.")],
  week: [t("In de app vul ik je week voor je, met de prijzen van jouw winkel."), t("In de app reken ik mee met wat je al in huis hebt.")],
  lijst: [t("In de app zie je welke winkel het goedkoopst is voor je hele lijst."), t("In de app komt wat je al in huis hebt niet op je lijst.")],
  huis: [t("In de app houd ik je koelkast bij en zoek ik recepten bij je restjes.")],
  zoek: [t("Een leuk recept gezien op TikTok of Instagram? Deel het in de app en ik schrijf het uit.")],
});

const lees = () => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(TIPS_KEY);
  } catch {
    /* geen opslag */
  }
  return leesTips(raw, todayNL(), Date.now());
};
const bewaar = (s: TipStand) => {
  try {
    localStorage.setItem(TIPS_KEY, JSON.stringify(s));
    return true;
  } catch {
    // Zonder opslag weten we niet hoe vaak Bietje al kwam. Dan liever niet.
    return false;
  }
};

/** Is iemand ergens mee bezig? Dan wacht Bietje: een venster, de kookmodus, of typen in een tekstvak. */
const bezig = () => document.visibilityState !== "visible" || !!document.querySelector("dialog[open], [role=dialog], [role=menu]") || !!document.activeElement?.matches("input, textarea, select");

/** Bietje die af en toe even opduikt met een tip over de app. Houdt niets tegen en gaat weg als je verder klikt. */
export function BietjeTip() {
  const t = useT();
  const pad = usePathname();
  const stil = useReducedMotion();
  const [tip, setTip] = useState<{ pad: string; tekst: string } | null>(null);

  useEffect(() => {
    setTip(null);
    if (!heeftSessie(document.cookie)) return;
    const s = lees();
    bewaar({ ...s, paginas: s.paginas + 1 });
    const plek = plekVan(pad);
    if (!plek) return;
    const klok = setInterval(() => {
      const nu = lees();
      if (bezig() || !isTijdVoorTip(nu, Date.now())) return;
      const keus = zinnen(t)[plek];
      const tekst = keus.find((z) => z !== nu.vorige) ?? keus[0];
      if (!bewaar(naTip(nu, tekst, Date.now()))) return;
      setTip({ pad, tekst });
    }, TIPS.wachtMs);
    return () => clearInterval(klok);
  }, [pad, t]);

  const open = tip?.pad === pad ? tip : null;
  const sluit = () => setTip(null);
  return (
    <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-3 top-[4.5rem] z-40 md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:w-[25rem]">
      <AnimatePresence>
        {open && (
          <motion.aside
            aria-label={t("Tip over de app")}
            initial={stil ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={stil ? { duration: 0.15 } : { type: "spring", stiffness: 340, damping: 26 }}
            className="pointer-events-auto relative flex items-center gap-3 rounded-3xl bg-ink-deep py-4 pl-3 pr-4 text-on-ink shadow-2xl ring-1 ring-on-ink/15"
          >
            <div className="w-20 shrink-0 sm:w-24"><Bietje houding="zwaai" /></div>
            <div className="min-w-0 flex-1">
              <p className="pr-9 text-lg font-semibold leading-snug">{open.tekst}</p>
              <Link href={APP_LINK || "/#app"} onClick={sluit} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-tag px-4 font-bold text-on-tag transition hover:brightness-95">
                {APP_LINK ? <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" /> : <Clock3 className="h-5 w-5 shrink-0" aria-hidden="true" />} {APP_LINK ? t("Haal de app") : t("Binnenkort")}
              </Link>
            </div>
            <button type="button" onClick={sluit} aria-label={t("Tip sluiten")} className="absolute right-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-xl transition hover:bg-on-ink/10">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
