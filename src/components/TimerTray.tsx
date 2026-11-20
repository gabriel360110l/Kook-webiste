"use client";

import { AnimatePresence, motion } from "motion/react";
import { BellRing, Pause, Play, X } from "lucide-react";
import { formatClock } from "@/lib/timers";
import type { Timer } from "./useTimers";

export function TimerTray({ timers, now, onRemove, onTogglePause, className = "", position = "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-5" }: { timers: Timer[]; now: number; onRemove: (id: number) => void; onTogglePause: (id: number) => void; className?: string; position?: string }) {
  return (
    <div className={`no-print pointer-events-none fixed ${position} left-5 z-[60] flex flex-col gap-2 ${className}`} aria-live="polite">
      <AnimatePresence>
        {timers.map((t) => {
          const paused = t.pausedLeft !== null;
          const left = Math.max(0, (paused ? t.pausedLeft! : t.endsAt - now) / 1000);
          const pct = t.done ? 100 : 100 - (left / t.total) * 100;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: -30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.9 }}
              className={`pointer-events-auto relative flex w-64 items-center gap-3 overflow-hidden rounded-2xl border p-3 pr-2 shadow-xl ${t.done ? "animate-pulse border-destructive/40 bg-destructive text-on-destructive" : "border-border bg-card"}`}
            >
              {!t.done && <span className="absolute inset-y-0 left-0 bg-accent/10 transition-[width] duration-300" style={{ width: `${pct}%` }} />}
              <span className="relative">
                {t.done ? <BellRing className="h-5 w-5" /> : <span className={`font-mono text-xl font-semibold tabular-nums ${paused ? "text-muted-foreground" : ""}`}>{formatClock(left)}</span>}
              </span>
              <span className="relative flex-1 truncate text-sm font-medium">{t.done ? "Klaar!" : paused ? "Gepauzeerd" : t.label}</span>
              {!t.done && (
                <button
                  onClick={() => onTogglePause(t.id)}
                  aria-label={paused ? "Timer verder laten lopen" : "Timer pauzeren"}
                  aria-pressed={paused}
                  className="relative grid h-9 w-9 place-items-center rounded-full bg-accent/15 text-accent hover:bg-accent/25"
                >
                  {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                </button>
              )}
              <button onClick={() => onRemove(t.id)} aria-label="Timer stoppen" className="relative grid h-8 w-8 place-items-center rounded-full hover:bg-foreground/10">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
