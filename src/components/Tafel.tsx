"use client";

import { AnimatePresence, motion } from "motion/react";

const veer = { type: "spring" as const, stiffness: 380, damping: 22 };

/** Ronde tafel met voor elke persoon een bord. Met `dekken` komen de borden bij het openen één voor één neer. */
export function Tafel({ personen, fotos, dekken = false, className = "max-w-[290px]" }: { personen: number; fotos: string[]; dekken?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto aspect-square w-full rounded-full bg-tag ${className}`}>
      <AnimatePresence initial={dekken}>
        {Array.from({ length: personen }, (_, i) => {
          const hoek = (i / personen) * Math.PI * 2 - Math.PI / 2;
          const straal = personen === 1 ? 0 : 33;
          const plek = { left: `${50 + Math.cos(hoek) * straal}%`, top: `${50 + Math.sin(hoek) * straal}%` };
          return (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -90, ...plek }}
              animate={{ scale: 1, rotate: 0, ...plek }}
              exit={{ scale: 0, opacity: 0 }}
              transition={dekken ? { ...veer, stiffness: 220, damping: 18, delay: 0.2 + i * 0.12 } : veer}
              className="absolute -ml-[13%] -mt-[13%] grid h-[26%] w-[26%] place-items-center rounded-full bg-receipt shadow-md"
            >
              {fotos[i % fotos.length] && <img src={fotos[i % fotos.length]} alt="" className="h-[74%] w-[74%] rounded-full object-cover" />}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
