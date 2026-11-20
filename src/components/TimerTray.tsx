"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellRing, Pause, Play, X } from "lucide-react";
import { formatClock, secondsLeft } from "@/lib/timers";
import { useT } from "./I18nProvider";
import { useTimers } from "./useTimers";

export const DEFAULT_TRAY = "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-5";

/** Zwevende timers linksonder, op elke pagina. */
export function TimerTray({ position = DEFAULT_TRAY }: { position?: string }) {
  const { timers, now, remove, togglePause, notify, askNotify } = useTimers();
  const path = usePathname();
  const tr = useT();
  const anyRunning = timers.some((t) => !t.done);
  return (
    <div className={`no-print pointer-events-none fixed ${position} left-4 z-[60] flex flex-col gap-2 sm:left-5`} aria-live="polite">
      <AnimatePresence>
        {timers.map((t) => {
          const paused = t.pausedLeft !== null;
          const left = secondsLeft(t, now);
          const pct = t.done ? 100 : 100 - (left / t.total) * 100;
          const elsewhere = t.recipe && t.recipe.href !== path;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: -30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.9 }}
              className={`pointer-events-auto relative flex w-[17rem] items-center gap-3 overflow-hidden rounded-2xl border p-3 pr-2 shadow-xl ${t.done ? "animate-pulse border-destructive/40 bg-destructive text-on-destructive" : "border-border bg-card"}`}
            >
              {!t.done && <span className="absolute inset-y-0 left-0 bg-accent/10 transition-[width] duration-300" style={{ width: `${pct}%` }} />}
              <span className="relative">
                {t.done ? <BellRing className="h-5 w-5" /> : <span className={`text-xl font-semibold tabular-nums ${paused ? "text-muted-foreground" : ""}`}>{formatClock(left)}</span>}
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{t.done ? tr("Klaar: {label}", { label: t.label }) : paused ? tr("Gepauzeerd") : t.label}</span>
                {elsewhere && (
                  <Link href={t.recipe!.href} className={`block truncate text-xs underline-offset-2 hover:underline ${t.done ? "text-on-destructive/85" : "text-muted-foreground"}`}>
                    {t.recipe!.title}
                  </Link>
                )}
              </span>
              {!t.done && (
                <button
                  onClick={() => togglePause(t.id)}
                  aria-label={paused ? tr("Timer verder laten lopen") : tr("Timer pauzeren")}
                  aria-pressed={paused}
                  className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/15 text-accent hover:bg-accent/25"
                >
                  {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                </button>
              )}
              <button onClick={() => remove(t.id)} aria-label={t.done ? tr("Wekker uitzetten") : tr("Timer stoppen")} className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-foreground/10">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
        {anyRunning && notify === "default" && (
          <motion.button
            key="notify"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={askNotify}
            className="pointer-events-auto flex w-[17rem] items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-semibold text-muted-foreground shadow-md transition hover:text-foreground"
          >
            <Bell className="h-4 w-4 shrink-0 text-accent" /> {tr("Ook een melding als je in een ander tabblad zit")}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
