"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ListChecks, Sun, Timer, X } from "lucide-react";
import { findDurations } from "@/lib/timers";
import { StepText } from "./StepText";
import type { Ingredient } from "@/lib/types";
import type { ViewRecipe } from "./RecipeView";

type Scaled = Ingredient & { display: string };

/** Volledig scherm: één stap tegelijk, grote letters, scherm blijft aan. */
export function CookMode({
  recipe, ingredients, servings, doneSteps, onToggleStep, onTimer, onClose,
}: {
  recipe: ViewRecipe;
  ingredients: Scaled[];
  servings: number | null;
  doneSteps: Set<number>;
  onToggleStep: (i: number) => void;
  onTimer: (label: string, seconds: number) => void;
  onClose: () => void;
}) {
  const steps = recipe.steps;
  const firstOpen = steps.findIndex((_, i) => !doneSteps.has(i));
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [dir, setDir] = useState(1);
  const [showIng, setShowIng] = useState(false);
  const [awake, setAwake] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = (to: number) => {
    if (to < 0 || to >= steps.length) return;
    setDir(to > index ? 1 : -1);
    setIndex(to);
  };

  // Scherm aan houden (Wake Lock API)
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      try {
        lock = await navigator.wakeLock?.request("screen");
        setAwake(!!lock);
      } catch {
        setAwake(false);
      }
    };
    request();
    const onVis = () => document.visibilityState === "visible" && request();
    document.addEventListener("visibilitychange", onVis);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      lock?.release().catch(() => {});
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => {
          setDir(1);
          return Math.min(i + 1, steps.length - 1);
        });
      }
      if (e.key === "ArrowLeft") {
        setIndex((i) => {
          setDir(-1);
          return Math.max(i - 1, 0);
        });
      }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose, steps.length]);

  const ingredientNames = useMemo(() => ingredients.map((i) => i.name), [ingredients]);
  const step = steps[index];
  const durations = findDurations(step);
  const isLast = index === steps.length - 1;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Kookmodus: ${recipe.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex flex-col bg-[var(--ink-deep)] text-[var(--on-ink)]"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-sm text-on-ink/60">{recipe.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-on-ink/50">
            <Sun className="h-3.5 w-3.5" /> {awake ? "Scherm blijft aan" : "Scherm kan uitgaan op dit apparaat"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowIng(true)} className="flex items-center gap-2 rounded-xl bg-on-ink/10 px-3.5 py-2.5 text-sm font-semibold transition hover:bg-on-ink/20">
            <ListChecks className="h-4 w-4" /> <span className="hidden sm:inline">Ingrediënten</span>
          </button>
          <button onClick={onClose} aria-label="Kookmodus sluiten" className="grid h-11 w-11 place-items-center rounded-xl bg-on-ink/10 transition hover:bg-on-ink/20">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* voortgang */}
      <div className="flex gap-1.5 px-5">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-label={`Ga naar stap ${i + 1}`}
            aria-current={i === index ? "step" : undefined}
            className="group flex-1 py-2"
          >
            <span className="block h-1.5 overflow-hidden rounded-full bg-on-ink/15 transition-colors group-hover:bg-on-ink/25">
              <motion.span
                className="block h-full origin-left bg-butter"
                initial={false}
                animate={{ scaleX: i <= index ? 1 : 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
          </button>
        ))}
      </div>

      <div className="relative flex flex-1 items-center overflow-hidden px-5">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={index}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-3xl"
          >
            <p className="font-serif text-xl text-butter">Stap {index + 1} van {steps.length}</p>
            <StepText text={step} names={ingredientNames} className="mt-4 text-3xl font-medium leading-snug sm:text-4xl md:text-5xl md:leading-tight [&_strong]:text-butter" />
            {durations.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {durations.map((d, j) => (
                  <button
                    key={j}
                    onClick={() => onTimer(`Stap ${index + 1}: ${d.label}`, d.seconds)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-lg font-semibold text-on-accent transition hover:brightness-110 active:scale-95"
                  >
                    <Timer className="h-5 w-5" /> Start timer {d.label}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <button onClick={() => go(index - 1)} disabled={index === 0} className="flex h-16 items-center gap-2 rounded-2xl bg-on-ink/10 px-5 text-lg font-semibold transition hover:bg-on-ink/20 disabled:opacity-30">
          <ChevronLeft className="h-6 w-6" /> <span className="hidden sm:inline">Vorige</span>
        </button>
        <button
          onClick={() => {
            if (!doneSteps.has(index)) onToggleStep(index);
            if (isLast) onClose();
            else go(index + 1);
          }}
          className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-butter text-lg font-semibold text-on-butter transition hover:brightness-105 active:scale-[0.99]"
        >
          {isLast ? "Klaar, eet smakelijk!" : "Klaar, volgende stap"} {!isLast && <ChevronRight className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {showIng && (
          <>
            <motion.button aria-label="Sluiten" className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowIng(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-card p-6 text-foreground shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">Ingrediënten</h2>
                <button onClick={() => setShowIng(false)} aria-label="Sluiten" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              {servings && <p className="mt-1 text-sm text-muted-foreground">Voor {servings} {servings === 1 ? "persoon" : "personen"}</p>}
              <ul className="mt-4 divide-y divide-border">
                {ingredients.map((ing, i) => (
                  <li key={i} className="py-3 text-lg">
                    <b className="font-semibold">{[ing.display, ing.unit].filter(Boolean).join(" ")}</b> {ing.name}
                  </li>
                ))}
              </ul>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
