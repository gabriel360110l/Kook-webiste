"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellRing, Cake, ChevronLeft, ChevronRight, CookingPot, Flame, Hourglass, ListChecks, Pause, Play, Refrigerator, Sun, Timer as TimerIcon, Volume2, X } from "lucide-react";
import { findDurations, formatClock, secondsLeft } from "@/lib/timers";
import { findPrepTasks, type PrepTask } from "@/lib/prep";
import { ingredientsInStep } from "@/lib/highlight";
import { StepText } from "./StepText";
import { useTimers } from "./useTimers";
import type { Ingredient } from "@/lib/types";
import type { ViewRecipe } from "./RecipeView";
import { useT, type T } from "./I18nProvider";

type Scaled = Ingredient & { display: string };

const PREP_ICON: Record<PrepTask["kind"], typeof Flame> = {
  oven: Flame,
  wachten: Hourglass,
  water: CookingPot,
  kamertemperatuur: Refrigerator,
  bakvorm: Cake,
};

/** Tekst van een voorbereidingstaak in de gekozen taal. */
function prepText(task: PrepTask, t: T) {
  const fan = task.fan ? t(" (hetelucht)") : "";
  switch (task.kind) {
    case "oven":
      return task.temp ? t("Verwarm de oven voor op {temp} °C", { temp: task.temp }) + fan : t("Verwarm de oven voor") + fan;
    case "wachten":
      return task.overnight
        ? t("Let op: in stap {n} moet het een nacht wachten", { n: task.step + 1 })
        : task.wait
          ? t("Let op: in stap {n} moet het {wait} wachten", { n: task.step + 1, wait: task.wait })
          : t(task.text);
    default:
      return t(task.text);
  }
}

const amount = (ing: Scaled) => [ing.display, ing.unit].filter(Boolean).join(" ");

/**
 * Volledig scherm: eerst wat je vooraf moet doen (oven aan, water opzetten),
 * dan één stap tegelijk met grote letters, en aan het eind een afsluitscherm.
 * Het scherm blijft aan zolang de kookmodus open is.
 */
export function CookMode({
  recipe, ingredients, servings, doneSteps, onToggleStep, onTimer, onClose, onFinished, finishSlot,
}: {
  recipe: ViewRecipe;
  ingredients: Scaled[];
  servings: number | null;
  doneSteps: Set<number>;
  onToggleStep: (i: number) => void;
  onTimer: (label: string, seconds: number) => void;
  onClose: () => void;
  /** Aangeroepen als je de laatste stap afrondt. */
  onFinished?: () => void;
  /** Extra inhoud op het eindscherm, zoals een "Gemaakt"-knop. */
  finishSlot?: React.ReactNode;
}) {
  const t = useT();
  const tr = t;
  const steps = recipe.steps;
  const prep = useMemo(() => findPrepTasks(steps), [steps]);
  const hasPrep = prep.length > 0;
  const firstOpen = steps.findIndex((_, i) => !doneSteps.has(i));
  // -1 = voorbereiden, steps.length = klaar.
  const [index, setIndex] = useState(() => (doneSteps.size === 0 && hasPrep ? -1 : firstOpen === -1 ? 0 : firstOpen));
  const [dir, setDir] = useState(1);
  const [showIng, setShowIng] = useState(false);
  const [awake, setAwake] = useState(false);
  const [prepDone, setPrepDone] = useState<Set<number>>(new Set());
  const touchX = useRef<number | null>(null);
  const { timers, now, remove, togglePause, setHidden, notify, askNotify, testSound } = useTimers();
  const min = hasPrep ? -1 : 0;
  const finishedOnce = useRef(false);

  const go = (to: number) => {
    if (to < min || to > steps.length) return;
    setDir(to > index ? 1 : -1);
    setIndex(to);
  };
  const goRef = useRef(go);
  goRef.current = go;
  const indexRef = useRef(index);
  indexRef.current = index;

  const finish = () => {
    if (!finishedOnce.current) {
      finishedOnce.current = true;
      onFinished?.();
    }
  };

  // De kookmodus toont de timers zelf, groot.
  useEffect(() => {
    setHidden(true);
    return () => setHidden(false);
  }, [setHidden]);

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
      if (e.key === "ArrowRight" || (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON")) {
        e.preventDefault();
        goRef.current(Math.min(indexRef.current + 1, steps.length - 1));
      }
      if (e.key === "ArrowLeft") goRef.current(indexRef.current - 1);
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose, steps.length]);

  const ingredientNames = useMemo(() => ingredients.map((i) => i.name), [ingredients]);
  const isPrep = index === -1;
  const isEnd = index === steps.length;
  const step = !isPrep && !isEnd ? steps[index] : "";
  const durations = step ? findDurations(step) : [];
  const needed = step ? ingredientsInStep(step, ingredientNames).map((i) => ingredients[i]) : [];
  const isLast = index === steps.length - 1;
  const next = !isPrep && !isEnd && !isLast ? steps[index + 1] : isPrep ? steps[0] : null;

  const primary = () => {
    if (isPrep) return go(0);
    if (isEnd) return onClose();
    if (!doneSteps.has(index)) onToggleStep(index);
    if (isLast) finish();
    go(index + 1);
  };
  const primaryLabel = isPrep ? t("Begin met stap 1") : isEnd ? t("Terug naar het recept") : isLast ? t("Klaar met koken") : t("Klaar, volgende stap");

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t("Kookmodus: {title}", { title: recipe.title })}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex flex-col bg-ink-deep text-on-ink"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || showIng) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 60) go(Math.min(index + (dx < 0 ? 1 : -1), steps.length - 1 + (isEnd ? 1 : 0)));
        touchX.current = null;
      }}
    >
      {/* kop */}
      <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-8">
        <div className="min-w-0">
          <p className="truncate font-serif text-lg font-semibold">{recipe.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-on-ink/60">
            <Sun className="h-3.5 w-3.5" /> {awake ? t("Scherm blijft aan") : t("Scherm kan uitgaan op dit apparaat")}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setShowIng(true)} aria-label={t("Ingrediënten")} className="flex h-11 items-center gap-2 rounded-xl bg-on-ink/10 px-3.5 text-sm font-semibold transition hover:bg-on-ink/20">
            <ListChecks className="h-4 w-4" /> <span className="hidden sm:inline">{t("Ingrediënten")}</span>
          </button>
          <button onClick={onClose} aria-label={t("Kookmodus sluiten")} className="grid h-11 w-11 place-items-center rounded-xl bg-on-ink/10 transition hover:bg-on-ink/20">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* voortgang: eerst het voorbereiden, dan elke stap */}
      <div className="mt-3 flex gap-1.5 px-5 sm:px-8">
        {hasPrep && (
          <button onClick={() => go(-1)} aria-label={t("Ga naar voorbereiden")} aria-current={isPrep ? "step" : undefined} className="group w-8 py-2 sm:w-12">
            <span className="flex h-1.5 overflow-hidden rounded-full bg-on-ink/15 group-hover:bg-on-ink/25">
              <motion.span className="block h-full w-full origin-left bg-on-ink/70" initial={false} animate={{ scaleX: 1 }} />
            </span>
          </button>
        )}
        {steps.map((_, i) => (
          <button key={i} onClick={() => go(i)} aria-label={t("Ga naar stap {n}", { n: i + 1 })} aria-current={i === index ? "step" : undefined} className="group flex-1 py-2">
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

      {/* inhoud */}
      <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-8">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={index}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center py-8"
          >
            {isPrep ? (
              <PrepScreen
                tasks={prep}
                done={prepDone}
                onToggle={(i) => setPrepDone((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
                onTimer={onTimer}
                ingredientCount={ingredients.length}
                onShowIngredients={() => setShowIng(true)}
              />
            ) : isEnd ? (
              <div className="max-w-3xl">
                <p className="font-serif text-6xl font-bold leading-none text-butter sm:text-8xl">{t("Eet smakelijk!")}</p>
                <p className="mt-5 text-xl text-on-ink/75 sm:text-2xl">{t("Alle {n} stappen van {title} zijn klaar.", { n: steps.length, title: recipe.title })}</p>
                {finishSlot && <div className="mt-8">{finishSlot}</div>}
                {timers.some((t) => !t.done) && <p className="mt-8 text-on-ink/70">{t("Er loopt nog een timer. Die blijft lopen als je de kookmodus sluit.")}</p>}
              </div>
            ) : (
              <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_17rem] md:gap-14">
                <div className="max-w-3xl">
                  <p className="flex items-baseline gap-3 font-serif text-butter">
                    <span className="text-7xl font-bold leading-none tabular-nums sm:text-8xl">{index + 1}</span>
                    <span className="text-xl text-on-ink/60">{t("van {n}", { n: steps.length })}</span>
                  </p>
                  <StepText text={step} names={ingredientNames} className="mt-5 text-[1.75rem] font-medium leading-snug sm:text-4xl md:text-[2.75rem] md:leading-tight [&_strong]:text-butter" />
                  {durations.length > 0 && (
                    <div className="mt-8 flex flex-wrap gap-3">
                      {durations.map((d, j) => (
                        <button
                          key={j}
                          onClick={() => onTimer(t("Stap {n}: {label}", { n: index + 1, label: d.label }), d.seconds)}
                          className="inline-flex h-14 items-center gap-2 rounded-2xl border-2 border-butter px-5 text-lg font-semibold text-butter transition hover:bg-butter hover:text-on-butter"
                        >
                          <TimerIcon className="h-5 w-5" /> {t("Start timer {label}", { label: d.label })}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {needed.length > 0 && (
                  <aside className="self-start border-t-2 border-on-ink/25 pt-4">
                    <h2 className="font-serif text-lg font-semibold">{t("Nodig in deze stap")}</h2>
                    <ul className="mt-2 divide-y divide-on-ink/10">
                      {needed.map((ing, i) => (
                        <li key={i} className="py-2.5 text-lg leading-snug">
                          {amount(ing) && <b className="font-semibold text-butter">{amount(ing)} </b>}
                          {ing.name}
                        </li>
                      ))}
                    </ul>
                  </aside>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* timers, groot en altijd in beeld */}
      {timers.length > 0 && (
        <div className="flex gap-2 overflow-x-auto px-5 pb-1 pt-3 sm:px-8" aria-live="polite">
          {timers.map((t) => {
            const paused = t.pausedLeft !== null;
            return (
              <div key={t.id} className={`flex shrink-0 items-center gap-3 rounded-2xl py-2 pl-4 pr-2 ${t.done ? "animate-pulse bg-butter text-on-butter" : "bg-on-ink/10"}`}>
                {t.done ? <BellRing className="h-6 w-6" /> : <span className={`text-2xl font-semibold tabular-nums ${paused ? "text-on-ink/50" : "text-butter"}`}>{formatClock(secondsLeft(t, now))}</span>}
                <span className="max-w-[11rem] truncate text-sm font-medium">{t.done ? tr("Klaar: {label}", { label: t.label }) : paused ? tr("Gepauzeerd") : t.label}</span>
                {!t.done && (
                  <button onClick={() => togglePause(t.id)} aria-label={paused ? tr("Timer verder laten lopen") : tr("Timer pauzeren")} aria-pressed={paused} className="grid h-10 w-10 place-items-center rounded-full bg-on-ink/10 hover:bg-on-ink/20">
                    {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                  </button>
                )}
                <button onClick={() => remove(t.id)} aria-label={t.done ? tr("Wekker uitzetten") : tr("Timer stoppen")} className={`grid h-10 w-10 place-items-center rounded-full ${t.done ? "bg-on-butter/10 hover:bg-on-butter/20" : "hover:bg-on-ink/15"}`}>
                  <X className="h-5 w-5" />
                </button>
              </div>
            );
          })}
          {notify === "default" && timers.some((t) => !t.done) && (
            <button onClick={askNotify} className="flex shrink-0 items-center gap-2 rounded-2xl px-3 text-sm font-semibold text-on-ink/70 hover:text-on-ink">
              <Bell className="h-4 w-4" /> {t("Melding aanzetten")}
            </button>
          )}
        </div>
      )}

      {/* onderbalk */}
      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 sm:px-8">
        {next && (
          <p className="mb-3 line-clamp-1 text-sm text-on-ink/60">
            <span className="font-semibold text-on-ink/80">{isPrep ? t("Stap 1:") : t("Hierna:")}</span> {next}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button onClick={() => go(index - 1)} disabled={index <= min} aria-label={t("Vorige")} className="flex h-16 items-center gap-2 rounded-2xl bg-on-ink/10 px-5 text-lg font-semibold transition hover:bg-on-ink/20 disabled:opacity-30">
            <ChevronLeft className="h-6 w-6" /> <span className="hidden sm:inline">{t("Vorige")}</span>
          </button>
          <button onClick={primary} className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-butter text-lg font-semibold text-on-butter transition hover:brightness-105">
            {primaryLabel} {!isEnd && <ChevronRight className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showIng && (
          <>
            <motion.button aria-label={t("Sluiten")} className="absolute inset-0 bg-ink-deep/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowIng(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-card p-6 text-foreground shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">{t("Ingrediënten")}</h2>
                <button onClick={() => setShowIng(false)} aria-label={t("Sluiten")} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              {servings && <p className="mt-1 text-sm text-muted-foreground">{t(servings === 1 ? "Voor {n} persoon" : "Voor {n} personen", { n: servings })}</p>}
              <ul className="mt-4 divide-y divide-border">
                {ingredients.map((ing, i) => (
                  <li key={i} className="py-3 text-lg">
                    <b className="font-semibold">{amount(ing)}</b> {ing.name}
                  </li>
                ))}
              </ul>
              <button onClick={testSound} className="mt-6 flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
                <Volume2 className="h-4 w-4" /> {t("Test het timergeluid")}
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function PrepScreen({ tasks, done, onToggle, onTimer, ingredientCount, onShowIngredients }: {
  tasks: PrepTask[];
  done: Set<number>;
  onToggle: (i: number) => void;
  onTimer: (label: string, seconds: number) => void;
  ingredientCount: number;
  onShowIngredients: () => void;
}) {
  const tr = useT();
  return (
    <div className="max-w-3xl">
      <h2 className="font-serif text-5xl font-bold leading-none text-butter sm:text-7xl">{tr("Eerst dit")}</h2>
      <p className="mt-4 text-lg text-on-ink/75 sm:text-xl">{tr("Doe dit vóór stap 1, dan staat alles klaar als je het nodig hebt.")}</p>
      <ul className="mt-8 border-t-2 border-on-ink/25">
        {tasks.map((t, i) => {
          const Icon = PREP_ICON[t.kind];
          const on = done.has(i);
          return (
            <li key={t.kind} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-on-ink/10 py-4">
              <button onClick={() => onToggle(i)} aria-pressed={on} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? "border-butter bg-butter text-on-butter" : "border-on-ink/30 text-butter"}`}>
                  {on ? (
                    <svg viewBox="0 0 16 16" className="h-5 w-5" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : (
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <span className={`text-xl leading-snug sm:text-2xl ${on ? "text-on-ink/50 line-through decoration-butter/60" : ""}`}>{prepText(t, tr)}</span>
              </button>
              {t.timer && !on && (
                <button onClick={() => onTimer(tr(t.timer!.label), t.timer!.seconds)} className="ml-15 inline-flex h-11 items-center gap-2 rounded-xl border-2 border-butter/70 px-4 font-semibold text-butter transition hover:bg-butter hover:text-on-butter sm:ml-0">
                  <TimerIcon className="h-4 w-4" /> {tr("Timer {n} min", { n: Math.round(t.timer.seconds / 60) })}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {ingredientCount > 0 && (
        <button onClick={onShowIngredients} className="mt-6 inline-flex items-center gap-2 font-semibold text-on-ink/80 underline decoration-on-ink/30 underline-offset-4 hover:text-on-ink">
          <ListChecks className="h-5 w-5" /> {tr("Zet ook de {n} ingrediënten klaar", { n: ingredientCount })}
        </button>
      )}
    </div>
  );
}
