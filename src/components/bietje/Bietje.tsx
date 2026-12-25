"use client";

import { useEffect, useRef, type RefObject } from "react";
import { HOUDINGEN, kietel, nieuweStaat, reken, type Houding } from "@/lib/bietje/beweging";
import { teken, VAK } from "@/lib/bietje/tekening";

/** Zo lang kijkt Bietje naar de plek waar je tikte of met de muis bewoog. */
const KIJK_MS = 1600;

/**
 * Bietje, net als in de app. Vult de breedte van zijn vak (geef die mee met `className`).
 * Staat stil als hij niet in beeld is, en als je minder beweging wilt.
 */
export function Bietje({ houding = "rust", praat, kietels = 0, className = "" }: { houding?: Houding; praat?: RefObject<boolean>; kietels?: number; className?: string }) {
  const doek = useRef<HTMLCanvasElement>(null);
  const staat = useRef(nieuweStaat());
  const nu = useRef({ houding, t: 0 });

  useEffect(() => {
    if (kietels) kietel(staat.current, nu.current.t);
  }, [kietels]);

  useEffect(() => {
    nu.current.houding = houding;
    const el = doek.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const s = staat.current;
    let schaal = 1;
    const beeld = () => teken(c, s, nu.current.houding, nu.current.t, schaal);
    const maat = () => {
      const px = Math.max(1, Math.round(el.clientWidth * Math.min(2.5, window.devicePixelRatio || 1)));
      schaal = px / VAK.b;
      const hoog = Math.round(VAK.h * schaal);
      // Allebei vergelijken: een leeg doek is al 300 bij 150. Is Bietje toevallig 300 pixels breed
      // (240 op een scherm van 125%), dan bleef de hoogte anders 150 en viel de onderste helft weg.
      if (el.width !== px || el.height !== hoog) {
        el.width = px;
        el.height = hoog;
      }
      beeld();
    };

    const minder = window.matchMedia("(prefers-reduced-motion: reduce)");
    let beeldje = 0;
    let zichtbaar = false;
    let vorige = 0;
    let kijk = { x: 0, y: 0, tot: 0 };
    const lus = (ms: number) => {
      const dt = Math.min(0.05, vorige ? (ms - vorige) / 1000 : 0.016);
      vorige = ms;
      nu.current.t += dt;
      let naar: { x: number; y: number } | null = null;
      if (performance.now() < kijk.tot) {
        const r = el.getBoundingClientRect();
        naar = { x: kijk.x - r.left - r.width / 2, y: kijk.y - r.top - r.height * 0.6 };
      }
      // Kleine stapjes houden de veren rustig, ook op een trage computer.
      const n = Math.max(1, Math.ceil(dt / 0.009));
      for (let i = 0; i < n; i++) reken(s, HOUDINGEN, nu.current.houding, praat?.current ?? false, dt / n, nu.current.t, naar);
      beeld();
      beeldje = requestAnimationFrame(lus);
    };
    const zet = () => {
      cancelAnimationFrame(beeldje);
      vorige = 0;
      if (minder.matches) {
        // Zonder beweging: meteen in de eindhouding.
        for (let i = 0; i < 160; i++) reken(s, HOUDINGEN, nu.current.houding, false, 1 / 60, 0, null, true);
        beeld();
      } else if (zichtbaar) beeldje = requestAnimationFrame(lus);
    };
    const kijkNaar = (e: PointerEvent) => (kijk = { x: e.clientX, y: e.clientY, tot: performance.now() + KIJK_MS });

    const grootte = new ResizeObserver(maat);
    grootte.observe(el);
    const inBeeld = new IntersectionObserver(([x]) => {
      zichtbaar = x.isIntersecting;
      zet();
    });
    inBeeld.observe(el);
    minder.addEventListener("change", zet);
    window.addEventListener("pointermove", kijkNaar, { passive: true });
    window.addEventListener("pointerdown", kijkNaar, { passive: true });
    return () => {
      cancelAnimationFrame(beeldje);
      grootte.disconnect();
      inBeeld.disconnect();
      minder.removeEventListener("change", zet);
      window.removeEventListener("pointermove", kijkNaar);
      window.removeEventListener("pointerdown", kijkNaar);
    };
  }, [houding, praat]);

  return <canvas ref={doek} aria-hidden="true" className={`block h-auto w-full ${className}`} style={{ aspectRatio: `${VAK.b} / ${VAK.h}` }} />;
}
