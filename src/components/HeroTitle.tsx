"use client";

import { motion, useReducedMotion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Kop van de welkomstpagina: woorden schuiven één voor één omhoog, daarna tekent de krul zich. */
export function HeroTitle() {
  const reduce = useReducedMotion();
  const words = ["Recepten", "zonder"];
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { y: "110%" },
          animate: { y: "0%" },
          transition: { duration: 0.8, delay: 0.1 + i * 0.08, ease },
        };

  return (
    <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
      {words.map((w, i) => (
        <span key={w} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span className="inline-block" {...rise(i)}>
            {w}
          </motion.span>
          &nbsp;
        </span>
      ))}
      <span className="relative inline-block whitespace-nowrap align-bottom">
        <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span className="inline-block italic text-primary" {...rise(2)}>
            gedoe<span className="not-italic text-foreground">.</span>
          </motion.span>
        </span>
        <svg viewBox="0 0 200 20" className="pointer-events-none absolute -bottom-1 left-0 h-3 w-[calc(100%-0.3em)] text-secondary/60" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d="M2 14c30-10 60-10 90-2s70 6 106-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.55, ease }}
          />
        </svg>
      </span>
    </h1>
  );
}
