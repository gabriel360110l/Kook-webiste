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
        <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#f5d0b5] via-[#e8a37c] to-[#c2410c]">
          <PlateIllustration />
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

function PlateIllustration() {
  return (
    <svg viewBox="0 0 400 160" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <circle cx="270" cy="95" r="88" fill="#fffbeb" opacity="0.95" />
      <circle cx="270" cy="95" r="66" fill="#fde7d4" />
      <g stroke="#f59e0b" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9">
        <path d="M225 85c20-18 50 18 72-2s30 10 20 25" />
        <path d="M228 102c22-12 40 14 64 0s34 4 30 18" />
        <path d="M236 70c18-8 34 10 52 0s28 2 30 10" />
      </g>
      <circle cx="252" cy="88" r="9" fill="#dc2626" />
      <circle cx="292" cy="104" r="8" fill="#dc2626" />
      <circle cx="276" cy="74" r="6" fill="#b91c1c" />
      <path d="M300 70c8-6 16-2 18 4-8 2-14 0-18-4Z" fill="#059669" />
      <path d="M240 112c6-6 14-4 16 2-6 3-12 2-16-2Z" fill="#059669" />
      <g fill="#fff" opacity="0.35">
        <circle cx="60" cy="40" r="3" /><circle cx="110" cy="120" r="2" /><circle cx="150" cy="30" r="2.5" /><circle cx="40" cy="110" r="2" />
      </g>
    </svg>
  );
}
