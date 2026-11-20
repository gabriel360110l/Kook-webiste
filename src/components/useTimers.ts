"use client";

import { createContext, useContext, useEffect } from "react";
import type { Timer } from "@/lib/timers";

export type { Timer };

export type NotifyState = "unsupported" | "default" | "granted" | "denied";

export type TimerApi = {
  timers: Timer[];
  now: number;
  start: (label: string, seconds: number, recipe?: Timer["recipe"]) => void;
  remove: (id: number) => void;
  togglePause: (id: number) => void;
  /** Meldingen buiten het tabblad. */
  notify: NotifyState;
  askNotify: () => void;
  /** Speel het geluid één keer, om te testen. */
  testSound: () => void;
  /** Plaats van de zwevende timers; null = standaard. */
  setPlacement: (cls: string | null) => void;
  /** Verberg de zwevende timers (de kookmodus toont ze zelf). */
  setHidden: (hidden: boolean) => void;
};

export const TimerContext = createContext<TimerApi | null>(null);

/** Timers die blijven lopen als je naar een andere pagina gaat. */
export function useTimers(): TimerApi {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useTimers zonder TimerProvider");
  return ctx;
}

/** Zet de zwevende timers op een andere plek zolang dit scherm open is. */
export function useTimerPlacement(cls: string | null) {
  const { setPlacement } = useTimers();
  useEffect(() => {
    setPlacement(cls);
    return () => setPlacement(null);
  }, [cls, setPlacement]);
}
