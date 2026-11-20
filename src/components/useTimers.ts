"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** pausedLeft: resterende milliseconden zolang de timer op pauze staat, anders null. */
export type Timer = { id: number; label: string; total: number; endsAt: number; done: boolean; pausedLeft: number | null };

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* geen geluid mogelijk */
  }
}

export function useTimers() {
  const [timers, setTimers] = useState<Timer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const nextId = useRef(1);

  useEffect(() => {
    if (!timers.some((t) => !t.done && t.pausedLeft === null)) return;
    const i = setInterval(() => {
      const n = Date.now();
      setNow(n);
      setTimers((ts) => {
        let rang = false;
        const next = ts.map((t) => {
          if (!t.done && t.pausedLeft === null && t.endsAt <= n) {
            rang = true;
            return { ...t, done: true };
          }
          return t;
        });
        if (rang) beep();
        return rang ? next : ts;
      });
    }, 250);
    return () => clearInterval(i);
  }, [timers]);

  const start = useCallback((label: string, seconds: number) => {
    setNow(Date.now());
    setTimers((ts) => [...ts, { id: nextId.current++, label, total: seconds, endsAt: Date.now() + seconds * 1000, done: false, pausedLeft: null }]);
  }, []);
  const remove = useCallback((id: number) => setTimers((ts) => ts.filter((t) => t.id !== id)), []);

  /** Pauzeer of hervat een timer. */
  const togglePause = useCallback((id: number) => {
    const n = Date.now();
    setNow(n);
    setTimers((ts) =>
      ts.map((t) => {
        if (t.id !== id || t.done) return t;
        return t.pausedLeft === null ? { ...t, pausedLeft: Math.max(0, t.endsAt - n) } : { ...t, endsAt: n + t.pausedLeft, pausedLeft: null };
      }),
    );
  }, []);

  return { timers, now, start, remove, togglePause };
}
