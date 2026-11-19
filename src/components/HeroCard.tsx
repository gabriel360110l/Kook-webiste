"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ChefHat, Clock, Link2, Users } from "lucide-react";

const ingredients = [
  { q: 400, u: "g", n: "spaghetti" },
  { q: 2, u: "", n: "teentjes knoflook" },
  { q: 250, u: "ml", n: "kookroom" },
  { q: 1, u: "blik", n: "tomatenblokjes" },
];

/** Levend voorbeeld op het welkomstscherm: vinkjes en porties bewegen vanzelf. */
export function HeroCard() {
  const reduce = useReducedMotion();
  const [checked, setChecked] = useState(0);
  const [servings, setServings] = useState(4);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => {
      setChecked((c) => {
        if (c >= ingredients.length) {
          setServings((s) => (s === 4 ? 6 : 4));
          return 0;
        }
        return c + 1;
      });
    }, 1100);
    return () => clearInterval(t);
  }, [reduce]);

  const factor = servings / 4;

  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      {/* achtergrondkaart */}
      <motion.div
        initial={{ opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 6 }}
        transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 translate-x-6 translate-y-4 rounded-[28px] bg-accent/15 ring-1 ring-accent/20"
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl shadow-primary/15"
      >
        <div className="relative h-48 overflow-hidden bg-[#e8a37c]">
          <motion.img
            src="/images/pasta.jpg"
            alt=""
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-primary backdrop-blur">Koken</span>
        </div>
        <div className="p-6">
          <h3 className="font-serif text-2xl font-semibold">Romige tomatenpasta</h3>
          <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> 25 min</span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              <motion.span key={servings} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-semibold text-foreground">
                {servings}
              </motion.span>
              personen
            </span>
          </div>
          <ul className="mt-5 space-y-2.5">
            {ingredients.map((ing, i) => {
              const done = i < checked;
              return (
                <li key={ing.n} className="flex items-center gap-3 text-[15px]">
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors duration-300 ${done ? "border-accent bg-accent" : "border-border"}`}>
                    <motion.svg viewBox="0 0 12 12" className="h-3 w-3 text-white" initial={false} animate={{ pathLength: done ? 1 : 0 }}>
                      <motion.path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" initial={false} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: 0.25 }} />
                    </motion.svg>
                  </span>
                  <span className={`transition-all duration-300 ${done ? "text-muted-foreground line-through decoration-accent/60" : ""}`}>
                    <b className="font-semibold tabular-nums">{Math.round(ing.q * factor * 10) / 10} {ing.u}</b> {ing.n}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.div>
      {/* zwevende labels */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0, y: reduce ? 0 : [0, -6, 0] }}
        transition={{ opacity: { delay: 0.8 }, x: { delay: 0.8 }, y: { repeat: Infinity, duration: 4, ease: "easeInOut" } }}
        className="absolute -left-6 top-24 hidden rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-lg sm:block"
      >
        <span className="flex items-center gap-1.5 font-semibold"><Link2 className="h-4 w-4 text-primary" /> Geïmporteerd</span>
        <span className="block text-xs text-muted-foreground">van een receptensite</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0, y: reduce ? 0 : [0, 6, 0] }}
        transition={{ opacity: { delay: 1 }, x: { delay: 1 }, y: { repeat: Infinity, duration: 5, ease: "easeInOut" } }}
        className="absolute -right-4 bottom-10 hidden rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-lg sm:block"
      >
        <span className="flex items-center gap-1.5 font-semibold"><ChefHat className="h-4 w-4 text-accent" /> Kookmodus</span>
        <span className="block text-xs text-muted-foreground">scherm blijft aan</span>
      </motion.div>
    </div>
  );
}
