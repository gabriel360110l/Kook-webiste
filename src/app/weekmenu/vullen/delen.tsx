"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

export const veer = { type: "spring" as const, stiffness: 380, damping: 22 };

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

/** Confetti van twee kanten, één keer. Niet bij "minder beweging". */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  const stil = useReducedMotion();
  useEffect(() => {
    const c = ref.current;
    const x = c?.getContext("2d");
    if (!c || !x || stil) return;
    const k = Math.min(2, window.devicePixelRatio);
    const W = (c.width = window.innerWidth * k);
    const H = (c.height = window.innerHeight * k);
    const stijl = getComputedStyle(document.documentElement);
    const kleuren = ["--tag", "--secondary", "--accent", "--bake", "--primary"].map((n) => stijl.getPropertyValue(n).trim());
    const breed = Math.min(1.5, window.innerWidth / 700 + 0.4);
    const stukjes = Array.from({ length: 110 }, (_, i) => ({
      x: W * (i % 2 ? 0.05 : 0.95),
      y: H * 0.42,
      vx: (i % 2 ? 1 : -1) * (3 + Math.random() * 13) * k * breed,
      vy: -(7 + Math.random() * 13) * k,
      r: Math.random() * 6,
      s: (6 + Math.random() * 7) * k,
      kleur: kleuren[i % kleuren.length],
      d: 0.1 + Math.random() * 0.2,
    }));
    let n = 0;
    let vorig = 0;
    let id = requestAnimationFrame(function teken(t) {
      const dt = vorig ? Math.min(2.5, (t - vorig) / 16.7) : 1;
      vorig = t;
      n += dt;
      x.clearRect(0, 0, W, H);
      if (n >= 190) return;
      for (const p of stukjes) {
        p.vy = Math.min(p.vy + 0.34 * k * dt, 5.5 * k);
        p.vx *= 0.985 ** dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.d * dt;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.scale(1, Math.cos(p.r * 1.7));
        x.fillStyle = p.kleur;
        x.globalAlpha = Math.min(1, Math.max(0, (190 - n) / 40));
        x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        x.restore();
      }
      id = requestAnimationFrame(teken);
    });
    return () => cancelAnimationFrame(id);
  }, [stil]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />;
}
