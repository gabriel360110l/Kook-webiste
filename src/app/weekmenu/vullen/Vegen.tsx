"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { Check, X } from "lucide-react";
import { useT } from "@/components/I18nProvider";
import { Prijskaartje } from "@/components/Prijskaartje";
import { RecipeImage } from "@/components/RecipeImage";
import { aantalGerechten, kandidaten, kosten } from "@/lib/budget/reken";
import type { Gerecht, Voorkeuren } from "@/lib/budget/types";

/** Kies zelf: naar rechts is ja, naar links is nee. Ook met de knoppen of de pijltjes. */
export function Vegen({ v, gerechten, onKlaar, onStop }: { v: Voorkeuren; gerechten: Gerecht[]; onKlaar: (gekozen: Gerecht[]) => void; onStop: () => void }) {
  const t = useT();
  const [rij] = useState(() => {
    const a = kandidaten(gerechten, v);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  const nodig = Math.min(aantalGerechten(v), rij.length);
  const [nr, setNr] = useState(0);
  const [ja, setJa] = useState<Gerecht[]>([]);
  const [kant, setKant] = useState(1);
  const jaKnop = useRef<HTMLButtonElement>(null);
  const kaart = rij[nr];

  useEffect(() => {
    jaKnop.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const kies = (goed: boolean) => {
    if (!kaart || ja.length >= nodig) return;
    setKant(goed ? 1 : -1);
    const na = goed ? [...ja, kaart] : ja;
    setJa(na);
    if (na.length >= nodig || nr + 1 >= rij.length) window.setTimeout(() => onKlaar(na), 260);
    setNr(nr + 1);
  };

  const erbij = kaart ? kosten([...ja, kaart], v.winkel, v.personen) - kosten(ja, v.winkel, v.personen) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("Zelf kiezen met vegen")}
      className="fixed inset-0 z-[80] flex flex-col items-center overflow-hidden bg-panel px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-on-panel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") kies(true);
        if (e.key === "ArrowLeft") kies(false);
        if (e.key === "Escape") onStop();
      }}
    >
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold" aria-live="polite">{t("{n} van {m} gekozen", { n: ja.length, m: nodig })}</p>
          <button type="button" onClick={onStop} className="min-h-11 rounded-xl px-3 font-semibold transition hover:bg-on-panel/10">{t("Stoppen")}</button>
        </div>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: nodig }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${i < ja.length ? "bg-tag" : "bg-on-panel/20"}`} />
          ))}
        </div>
      </div>

      <div className="relative my-5 w-full max-w-md flex-1">
        {rij[nr + 1] && ja.length < nodig && (
          <div aria-hidden="true" className="absolute inset-0 scale-[0.94] overflow-hidden rounded-3xl opacity-60">
            <RecipeImage src={rij[nr + 1].foto} title={rij[nr + 1].titel} category="koken" />
          </div>
        )}
        <AnimatePresence custom={kant} initial={false}>
          {kaart && ja.length < nodig && <Kaart key={kaart.id} g={kaart} prijs={erbij} onKies={kies} />}
        </AnimatePresence>
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <button type="button" onClick={() => kies(false)} className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-on-panel/50 text-lg font-bold"><X className="h-6 w-6" aria-hidden="true" /> {t("Nee")}</button>
        <button type="button" ref={jaKnop} onClick={() => kies(true)} className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-tag text-lg font-bold text-on-tag"><Check className="h-6 w-6" aria-hidden="true" /> {t("Ja, lekker")}</button>
      </div>
    </div>
  );
}

function Kaart({ g, prijs, onKies }: { g: Gerecht; prijs: number; onKies: (goed: boolean) => void }) {
  const t = useT();
  const x = useMotionValue(0);
  const draai = useTransform(x, [-240, 240], [-13, 13]);
  const jaZicht = useTransform(x, [20, 130], [0, 0.85]);
  const neeZicht = useTransform(x, [-130, -20], [0.85, 0]);
  const los = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 95 || Math.abs(info.velocity.x) > 500) onKies(info.offset.x > 0);
  };
  return (
    <motion.article
      drag="x"
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={los}
      style={{ x, rotate: draai }}
      variants={{ weg: (k: number) => ({ x: k * 520, opacity: 0, transition: { duration: 0.28 } }) }}
      initial={{ scale: 0.94 }}
      animate={{ scale: 1 }}
      exit="weg"
      className="absolute inset-0 cursor-grab touch-pan-y select-none overflow-hidden rounded-3xl bg-card shadow-2xl active:cursor-grabbing"
    >
      <div className="pointer-events-none absolute inset-0"><RecipeImage src={g.foto} title={g.titel} category="koken" /></div>
      <motion.span aria-hidden="true" style={{ opacity: jaZicht }} className="absolute inset-0 grid place-items-center bg-accent font-serif text-6xl font-extrabold text-on-accent">{t("Ja")}</motion.span>
      <motion.span aria-hidden="true" style={{ opacity: neeZicht }} className="absolute inset-0 grid place-items-center bg-destructive font-serif text-6xl font-extrabold text-on-destructive">{t("Nee")}</motion.span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-ink-deep/85 p-5 text-on-ink">
        <div className="min-w-0" aria-live="polite">
          <h2 className="font-serif text-3xl font-bold leading-tight">{g.titel}</h2>
          <p className="mt-1">{[g.minuten ? t("{n} minuten", { n: g.minuten }) : "", t("{n} kcal", { n: g.voeding.kcal })].filter(Boolean).join(", ")}</p>
        </div>
        <span className="shrink-0 text-right text-sm"><Prijskaartje bedrag={prijs} className="text-3xl" /></span>
      </div>
    </motion.article>
  );
}
