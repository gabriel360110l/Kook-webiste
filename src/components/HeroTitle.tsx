"use client";

import { motion, useReducedMotion } from "motion/react";
import { useT } from "./I18nProvider";

const ease = [0.22, 1, 0.36, 1] as const;
const LINES = [
  { text: "Al je recepten op één plek.", className: "" },
  { text: "Zonder reclame.", className: "" },
];

/** Kop van de welkomstpagina: elke regel schuift zacht omhoog. */
export function HeroTitle() {
  const reduce = useReducedMotion();
  const t = useT();
  return (
    <h1 className="font-serif text-[3.25rem] font-bold leading-[0.98] tracking-tight sm:text-7xl">
      {LINES.map((line, i) => (
        <span key={line.text} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${line.className}`}
            initial={reduce ? false : { y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease }}
          >
            {t(line.text)}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}
