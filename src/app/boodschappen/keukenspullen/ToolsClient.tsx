"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useT } from "@/components/I18nProvider";
import { AankoopTabs } from "../AankoopTabs";

type Need = { id: string; name: string; recipes: { id: string; title: string }[] };

const KEY = "kookboek-keukenspullen-v1";
const spring = { type: "spring" as const, stiffness: 500, damping: 38 };

export function ToolsClient({ needs, hasRecipes }: { needs: Need[]; hasRecipes: boolean }) {
  const t = useT();
  const [have, setHave] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setHave(saved.filter((s) => typeof s === "string"));
    } catch {
      /* geen opslag */
    }
  }, []);

  const toggle = (id: string) => {
    const next = have.includes(id) ? have.filter((h) => h !== id) : [...have, id];
    setHave(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* geen opslag */
    }
  };

  const missing = needs.filter((n) => !have.includes(n.id));
  const got = needs.filter((n) => have.includes(n.id));

  return (
    <main className="mx-auto max-w-2xl px-5 pb-36 pt-10">
      <AankoopTabs />
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Keukenspullen")}</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        {hasRecipes
          ? t("Dit hebben je recepten nodig. Vink aan wat je al hebt, dan zie je wat je nog mist.")
          : t("Dit hoort in elke keuken. Bewaar recepten, dan zie je hier wat jouw recepten nodig hebben.")}
      </p>

      <section className="mt-8 border-t-2 border-foreground pt-5" aria-labelledby="mist-kop">
        <h2 id="mist-kop" className="font-serif text-2xl font-bold">
          {missing.length ? t("Nog niet in huis ({n})", { n: missing.length }) : t("Je hebt alles!")}
        </h2>
        <ul className="mt-3">
          <AnimatePresence initial={false}>
            {missing.map((n) => (
              <ToolRow key={n.id} need={n} checked={false} onToggle={() => toggle(n.id)} />
            ))}
          </AnimatePresence>
        </ul>
      </section>

      {got.length > 0 && (
        <section className="mt-8 border-t border-border pt-5" aria-labelledby="heb-kop">
          <h2 id="heb-kop" className="text-sm font-semibold text-muted-foreground">{t("Heb ik al ({n})", { n: got.length })}</h2>
          <ul className="mt-2">
            <AnimatePresence initial={false}>
              {got.map((n) => (
                <ToolRow key={n.id} need={n} checked onToggle={() => toggle(n.id)} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      )}
    </main>
  );
}

function ToolRow({ need, checked, onToggle }: { need: Need; checked: boolean; onToggle: () => void }) {
  const t = useT();
  const shown = need.recipes.slice(0, 3);
  const more = need.recipes.length - shown.length;
  return (
    <motion.li layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="border-b border-border/60 last:border-0">
      <div className="flex items-start gap-3.5 py-3.5">
        <button onClick={onToggle} aria-pressed={checked} aria-label={t(checked ? "{name}: heb ik niet" : "{name}: heb ik al", { name: t(need.name) })} className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${checked ? "border-accent bg-accent" : "border-border bg-card hover:border-primary/40"}`}>
          <svg viewBox="0 0 12 12" className={`h-3.5 w-3.5 text-on-accent ${checked ? "" : "opacity-0"}`} aria-hidden="true">
            <path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="min-w-0">
          <p className={`text-[16px] font-semibold ${checked ? "text-muted-foreground" : ""}`}>{t(need.name)}</p>
          {need.recipes.length > 0 && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t(need.recipes.length === 1 ? "Nodig voor" : "Nodig voor {n} recepten:", { n: need.recipes.length })}{" "}
              {shown.map((r, i) => (
                <span key={r.id}>
                  {i > 0 && ", "}
                  <Link href={`/recepten/${r.id}`} className="underline decoration-border underline-offset-2 hover:text-primary">{r.title}</Link>
                </span>
              ))}
              {more > 0 && t(" en {n} meer", { n: more })}
            </p>
          )}
        </div>
      </div>
    </motion.li>
  );
}
