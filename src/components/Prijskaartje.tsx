"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

const splits = (n: number) => n.toFixed(2).split(".");

/** Het gele kaartje uit het schap. Met `tel` loopt het bedrag naar de nieuwe prijs. */
export function Prijskaartje({ bedrag, tel = false, rond = false, className = "" }: { bedrag: number; tel?: boolean; rond?: boolean; className?: string }) {
  const euro = useRef<HTMLSpanElement>(null);
  const cent = useRef<HTMLElement>(null);
  const vorig = useRef(tel ? 0 : bedrag);
  const stil = useReducedMotion();
  const [e, c] = splits(bedrag);
  useEffect(() => {
    const zet = (n: number) => {
      const [a, b] = splits(n);
      if (euro.current) euro.current.textContent = a;
      if (cent.current) cent.current.textContent = b;
    };
    const van = vorig.current;
    vorig.current = bedrag;
    if (!tel || stil || van === bedrag) {
      zet(bedrag);
      return;
    }
    const a = animate(van, bedrag, { duration: 0.7, ease: "easeOut", onUpdate: zet });
    return () => a.stop();
  }, [bedrag, tel, stil]);
  return (
    <span className={`inline-flex items-start rounded bg-tag px-[0.3em] py-[0.16em] font-serif font-extrabold leading-none text-on-tag tabular-nums ${className}`}>
      <span className="sr-only">€ {rond ? Math.round(bedrag) : `${e},${c}`}</span>
      <span aria-hidden="true" className="inline-flex items-start">
        {rond ? (
          <>€{Math.round(bedrag)}</>
        ) : (
          <>
            <span ref={euro}>{e}</span>
            <sup ref={cent} className="static ml-[0.1em] align-baseline text-[0.52em] leading-[1.15]">{c}</sup>
          </>
        )}
      </span>
    </span>
  );
}
