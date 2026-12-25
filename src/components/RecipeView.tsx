"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChefHat, FolderPlus, Clock, ExternalLink, Heart, Minus, Pencil, PlayCircle, Plus, Printer, RotateCcw, Timer, Trash2, Users } from "lucide-react";
import { formatQuantity } from "@/lib/recipe-parser";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { findDurations } from "@/lib/timers";
import type { Ingredient, Recipe } from "@/lib/types";
import { AppTip } from "./AppTip";
import { Bietje } from "./bietje/Bietje";
import { CookMode } from "./CookMode";
import { RecipeActions, Sheet, type RecipeActionHandlers } from "./RecipeActions";
import { CookedQuestion, CookedToggle, FolderPicker, cookedText, type LibraryHandlers } from "./RecipeLibrary";
import { useLocale, useT } from "./I18nProvider";
import { useToast } from "./Toast";
import { RecipeImage } from "./RecipeImage";
import { TikTokEmbed } from "./TikTokEmbed";
import { StepText } from "./StepText";
import { DEFAULT_TRAY } from "./TimerTray";
import { useTimerPlacement, useTimers } from "./useTimers";

// Apart geladen: hier hangt de hele productlijst aan.
const Voedingswaarde = dynamic(() => import("./Voedingswaarde"));
const Kosten = dynamic(() => import("./Kosten"));

export type ViewRecipe = Omit<Recipe, "user_id" | "created_at"> & { ingredients: Ingredient[]; steps: string[] };

export type OwnActions = Omit<RecipeActionHandlers, "onAddToList" | "onPlan"> & {
  onAddToList: (factor: number) => ReturnType<RecipeActionHandlers["onAddToList"]>;
  onPlan: (day: string, servings: number | null) => ReturnType<RecipeActionHandlers["onPlan"]>;
};

function useStoredSet(key: string) {
  const [set, setSet] = useState<Set<number>>(new Set());
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) setSet(new Set(JSON.parse(raw)));
    } catch {
      /* geen opslag */
    }
  }, [key]);
  const update = (next: Set<number>) => {
    setSet(next);
    try {
      sessionStorage.setItem(key, JSON.stringify([...next]));
    } catch {
      /* geen opslag */
    }
  };
  return [set, update] as const;
}

export function RecipeView({
  recipe,
  demo = false,
  hasTabBar = false,
  onFavorite,
  onDelete,
  actions,
  library,
  shared,
  onCookFinished,
  finishSlot,
}: {
  recipe: ViewRecipe;
  demo?: boolean;
  /** Pagina heeft de menubalk onderin (telefoon): de kookknop komt daarboven. */
  hasTabBar?: boolean;
  onFavorite?: (fav: boolean) => Promise<void>;
  onDelete?: () => Promise<void>;
  actions?: OwnActions;
  /** Mappen en "Gemaakt" (alleen bij je eigen recepten). */
  library?: LibraryHandlers;
  /** Gedeeld recept van iemand anders (via een link). */
  shared?: { author: string; authorHref?: string; banner?: React.ReactNode; back?: { href: string; label: string }; rating?: React.ReactNode; after?: React.ReactNode };
  /** Wordt aangeroepen als je in de kookmodus de laatste stap afrondt (bijv. voor "Gemaakt"). */
  onCookFinished?: () => void;
  /** Extra inhoud op het eindscherm van de kookmodus. */
  finishSlot?: React.ReactNode;
}) {
  const readOnly = demo || !!shared;
  const base = recipe.servings ?? null;
  const [servings, setServings] = useState(base ?? 1);
  const factor = base ? servings / base : 1;
  const [checkedIng, setCheckedIng] = useStoredSet(`ing-${recipe.id}`);
  const [doneSteps, setDoneSteps] = useStoredSet(`step-${recipe.id}`);
  const [favorite, setFavorite] = useState(recipe.favorite);
  const [cooking, setCooking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [cooked, setCooked] = useState({ count: library?.cookedCount ?? 0, last: library?.lastCookedAt ?? null });
  const [inFolders, setInFolders] = useState(library?.inFolders ?? []);
  const [libSheet, setLibSheet] = useState<"folders" | "cooked" | null>(null);
  const toast = useToast();
  const t = useT();
  const locale = useLocale();
  // Alleen vragen als je zelf de stappen hebt afgevinkt, en één keer per bezoek.
  const touchedSteps = useRef(false);
  const askedCooked = useRef(false);
  const { start: startTimer } = useTimers();
  const path = usePathname();
  const start = (label: string, seconds: number) => startTimer(label, seconds, { title: recipe.title, href: path });
  // Op de telefoon staat de kookknop onderin; de timers komen daarboven.
  useTimerPlacement(
    recipe.steps.length > 0
      ? `${hasTabBar ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(5.5rem+env(safe-area-inset-bottom))]"} md:bottom-5`
      : DEFAULT_TRAY,
  );
  const total = totalMinutes(recipe.prep_minutes, recipe.cook_minutes);
  const foto = !!recipe.image_url;

  const toggle = (set: Set<number>, update: (s: Set<number>) => void, i: number) => {
    if (set === doneSteps) touchedSteps.current = true;
    const next = new Set(set);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    update(next);
  };

  const ingredientNames = useMemo(() => recipe.ingredients.map((i) => i.name), [recipe.ingredients]);
  const scaled = recipe.ingredients.map((i) => ({ ...i, display: formatQuantity(i.quantity, factor) }));
  const progress = recipe.steps.length ? doneSteps.size / recipe.steps.length : 0;
  const allDone = recipe.steps.length > 0 && doneSteps.size === recipe.steps.length;

  // Klaar met koken (alle stappen af en kookmodus dicht)? Vraag of je het gemaakt hebt.
  useEffect(() => {
    if (!library || cooking || !allDone || !touchedSteps.current || askedCooked.current) return;
    askedCooked.current = true;
    const t = setTimeout(() => setLibSheet("cooked"), 350);
    return () => clearTimeout(t);
  }, [library, cooking, allDone]);

  const markCooked = async (on: boolean) => {
    if (!library) return;
    const before = cooked;
    setCooked(on ? { count: before.count + 1, last: new Date().toISOString() } : { count: 0, last: null });
    const res = await library.onCooked(on);
    if (res.error) {
      setCooked(before);
      toast({ text: res.error });
      return;
    }
    setCooked({ count: res.count ?? 0, last: res.last ?? null });
    toast(on ? { text: t("Staat in je map Gemaakt"), href: "/recepten?map=gemaakt", action: t("Bekijk") } : { text: t("Niet meer gemaakt") });
  };

  return (
    <main className={recipe.steps.length > 0 ? "pb-40 md:pb-24" : "pb-24"}>
      {/* Kop */}
      <header className={`relative mx-auto max-w-6xl px-5 md:pt-8 ${foto ? "max-md:print:pt-8" : "pt-8"}`}>
        {/* Op de telefoon liggen de knoppen op de foto, net als in de app. */}
        <div className={`no-print flex items-center justify-between gap-3 ${foto ? "max-md:absolute max-md:inset-x-4 max-md:top-4 max-md:z-10 max-md:*:rounded-full max-md:*:bg-background max-md:*:shadow-md max-md:[&>a]:px-4 max-md:[&>p]:px-4 max-md:[&>p]:py-3" : ""}`}>
          {shared?.back ? (
            <Link href={shared.back.href} className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-muted-foreground transition hover:text-primary">
              <ArrowLeft className="h-4 w-4" /> {shared.back.label}
            </Link>
          ) : shared?.authorHref ? (
            <p className="text-sm font-semibold text-muted-foreground">
              {t("Recept van")}{" "}
              <Link href={shared.authorHref} className="text-primary underline-offset-4 hover:underline">@{shared.author}</Link>
            </p>
          ) : shared ? (
            <p className="text-sm font-semibold text-muted-foreground">{t("Gedeeld door {author}", { author: shared.author })}</p>
          ) : (
            <Link href={demo ? "/" : "/recepten"} className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-muted-foreground transition hover:text-primary">
              <ArrowLeft className="h-4 w-4" /> {demo ? t("Terug") : t("Alle recepten")}
            </Link>
          )}
          <div className="flex items-center gap-1">
            {!readOnly && (
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={async () => {
                  setFavorite(!favorite);
                  await onFavorite?.(!favorite);
                }}
                aria-pressed={favorite}
                aria-label={favorite ? t("Uit favorieten halen") : t("Aan favorieten toevoegen")}
                className={`grid h-11 w-11 place-items-center rounded-full transition hover:bg-muted ${favorite ? "text-destructive" : "text-muted-foreground"}`}
              >
                <motion.span key={String(favorite)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
                  <Heart className={`h-5 w-5 ${favorite ? "fill-current" : ""}`} />
                </motion.span>
              </motion.button>
            )}
            <button onClick={() => window.print()} aria-label={t("Printen")} className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
              <Printer className="h-5 w-5" />
            </button>
            {!readOnly && (
              <>
                <Link href={`/recepten/${recipe.id}/bewerken`} aria-label={t("Bewerken")} className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
                  <Pencil className="h-5 w-5" />
                </Link>
                <button onClick={() => setConfirmDelete(true)} aria-label={t("Verwijderen")} className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-5 md:mt-6 ${foto ? "" : "mt-4"} md:grid-cols-[1.1fr_1fr] md:items-end md:gap-8`}>
          <div className={foto ? "max-md:relative max-md:-mx-5 max-md:-mt-12 max-md:rounded-t-[28px] max-md:bg-background max-md:px-5 max-md:pt-6" : ""}>
            <h1 className="font-serif text-[2.2rem] leading-[1.1] [overflow-wrap:anywhere] sm:text-5xl">{recipe.title}</h1>
            {library && <div className="mt-3"><CookedToggle count={cooked.count} onToggle={() => markCooked(cooked.count === 0)} /></div>}
            {shared?.rating}
            {recipe.description && <p className="mt-3 max-w-xl text-lg leading-relaxed md:mt-4">{recipe.description}</p>}
            {total ? (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground md:hidden">
                <span className="flex items-center gap-1.5 font-semibold text-foreground"><Clock className="h-4 w-4 text-primary" /> {formatMinutes(total, locale)}</span>
                {recipe.prep_minutes ? <span>{t("{tijd} voorbereiden", { tijd: formatMinutes(recipe.prep_minutes, locale) })}</span> : null}
                {recipe.cook_minutes ? <span>{recipe.category === "bakken" ? t("{tijd} bakken", { tijd: formatMinutes(recipe.cook_minutes, locale) }) : t("{tijd} koken", { tijd: formatMinutes(recipe.cook_minutes, locale) })}</span> : null}
              </p>
            ) : null}
            <dl className="mt-6 hidden flex-wrap gap-3 md:flex">
              {recipe.prep_minutes ? <Meta label={t("Voorbereiden")} value={formatMinutes(recipe.prep_minutes, locale)} /> : null}
              {recipe.cook_minutes ? <Meta label={recipe.category === "bakken" ? t("Baktijd") : t("Kooktijd")} value={formatMinutes(recipe.cook_minutes, locale)} /> : null}
              {total ? <Meta label={t("Totaal")} value={formatMinutes(total, locale)} strong /> : null}
            </dl>
            {recipe.source_url && (
              <a href={recipe.source_url} target="_blank" rel="noopener noreferrer" className="no-print mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
                <ExternalLink className="h-4 w-4" />
                {t("Bron:")} {recipe.source_type === "tiktok" ? `TikTok${recipe.tiktok_author ? ` (@${recipe.tiktok_author.replace(/^@/, "")})` : ""}` : hostname(recipe.source_url)}
              </a>
            )}
            {actions && (
              <RecipeActions
                title={recipe.title}
                ingredientCount={recipe.ingredients.length}
                handlers={{
                  ...actions,
                  onAddToList: () => actions.onAddToList(factor),
                  onPlan: (day) => actions.onPlan(day, base ? servings : null),
                }}
                extra={
                  library
                    ? (pill) => (
                        <button onClick={() => setLibSheet("folders")} className={`${pill} ${inFolders.length ? "border-primary/40 text-primary" : ""}`}>
                          <FolderPlus className="h-4 w-4" /> {inFolders.length ? t(inFolders.length === 1 ? "In {n} map" : "In {n} mappen", { n: inFolders.length }) : t("In map")}
                        </button>
                      )
                    : undefined
                }
              />
            )}
            {library && cooked.count > 0 && <p className="no-print mt-3 text-sm text-muted-foreground">{cookedText(cooked.count, cooked.last, t, locale)}</p>}
            {shared?.banner}
          </div>
          <div className={`order-first overflow-hidden print:hidden max-md:-mx-5 max-md:h-[min(20rem,45vh)] md:order-none md:block md:aspect-[4/3] md:rounded-[28px] ${foto ? "" : "hidden"}`}>
            <RecipeImage src={recipe.image_url} title={recipe.title} category={recipe.category} />
          </div>
        </div>

        {recipe.steps.length > 0 && (
          <div className="no-print mt-8 hidden items-center gap-3 md:flex">
            <button
              onClick={() => setCooking(true)}
              className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary shadow-lg shadow-primary/25 transition hover:bg-primary-hover"
            >
              <ChefHat className="h-5 w-5 transition-transform group-hover:-rotate-12" /> {t("Begin met koken")}
            </button>
            {recipe.source_type === "tiktok" && recipe.source_url ? (
              <a href="#video" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 py-3.5 font-semibold transition hover:border-primary/40 hover:bg-muted">
                <PlayCircle className="h-5 w-5 text-accent" /> {t("Bekijk de video")}
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">{t("Eén stap tegelijk, grote letters, en je scherm blijft aan.")}</p>
            )}
          </div>
        )}
      </header>

      {/* Inhoud */}
      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-10 px-5 md:mt-12 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <section className="lg:rounded-3xl lg:bg-muted lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2 className="font-serif text-3xl">{t("Dit heb je nodig")}</h2>
              {checkedIng.size > 0 && (
                <button onClick={() => setCheckedIng(new Set())} className="no-print flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary">
                  <RotateCcw className="h-3.5 w-3.5" /> {t("Wis vinkjes")}
                </button>
              )}
            </div>
            {base && (
              <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-1 rounded-2xl bg-muted p-1.5 lg:bg-card">
                <button onClick={() => setServings((s) => Math.max(1, s - 1))} aria-label={t("Minder personen")} className="grid h-11 w-11 place-items-center rounded-xl bg-card text-primary transition active:scale-90 lg:bg-muted disabled:opacity-40" disabled={servings <= 1}>
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex items-center gap-2 font-semibold" aria-live="polite">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <motion.span key={servings} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="tabular-nums">{servings}</motion.span>
                  {servings === 1 ? t("persoon") : t("personen")}
                </span>
                <button onClick={() => setServings((s) => Math.min(99, s + 1))} aria-label={t("Meer personen")} className="grid h-11 w-11 place-items-center rounded-xl bg-card text-primary transition active:scale-90 lg:bg-muted">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
            {base && servings !== base && (
              <p className="no-print mt-2 text-center text-xs text-muted-foreground">
                {t("Origineel voor {n}.", { n: base })} <button className="font-semibold text-primary hover:underline" onClick={() => setServings(base)}>{t("Terugzetten")}</button>
              </p>
            )}
            {recipe.ingredients.length === 0 ? (
              <p className="mt-4 text-muted-foreground">{t("Nog geen ingrediënten.")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-border/70">
                {scaled.map((ing, i) => {
                  const on = checkedIng.has(i);
                  return (
                    <li key={i}>
                      <button onClick={() => toggle(checkedIng, setCheckedIng, i)} aria-pressed={on} className="flex w-full items-start gap-3 py-3 text-left">
                        <b className={`w-24 shrink-0 text-lg leading-snug [overflow-wrap:anywhere] ${on ? "text-muted-foreground" : "text-primary"}`}>{[ing.display, ing.unit].filter(Boolean).join(" ")}</b>
                        <span className={`min-w-0 flex-1 text-lg leading-snug [overflow-wrap:anywhere] transition-colors duration-300 ${on ? "text-muted-foreground line-through decoration-accent/50" : ""}`}>
                          {ing.name}
                        </span>
                        <Check on={on} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <Kosten ingredients={recipe.ingredients} servings={base} personen={servings} />
          <Voedingswaarde ingredients={recipe.ingredients} servings={base} />
        </aside>

        <div className="space-y-10">
          <section>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl">{t("Zo maak je het")}</h2>
              {recipe.steps.length > 0 && (
                <span className="no-print text-sm font-semibold text-muted-foreground">
                  {t("{n} van {totaal} klaar", { n: doneSteps.size, totaal: recipe.steps.length })}
                </span>
              )}
            </div>
            {recipe.steps.length > 0 && (
              <div className="no-print mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${progress * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              </div>
            )}
            {recipe.steps.length === 0 ? (
              <p className="mt-4 text-muted-foreground">{t("Nog geen stappen.")} {!readOnly && <Link className="font-semibold text-primary hover:underline" href={`/recepten/${recipe.id}/bewerken`}>{t("Voeg ze toe")}</Link>}</p>
            ) : (
              <ol className="mt-3 divide-y divide-border">
                {recipe.steps.map((step, i) => {
                  const done = doneSteps.has(i);
                  const durations = findDurations(step);
                  return (
                    <li key={i} className="flex gap-3 py-5 sm:gap-5">
                      <button
                        onClick={() => toggle(doneSteps, setDoneSteps, i)}
                        aria-pressed={done}
                        aria-label={done ? t("Stap {n} niet klaar", { n: i + 1 }) : t("Stap {n} klaar", { n: i + 1 })}
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-serif text-3xl leading-none transition-colors duration-300 ${done ? "bg-accent text-on-accent" : "text-primary hover:bg-muted"}`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {done ? (
                            <motion.svg key="c" viewBox="0 0 16 16" className="h-5 w-5" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                              <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </motion.svg>
                          ) : (
                            <motion.span key="n" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>{i + 1}</motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                      <div className="min-w-0 flex-1 pt-1.5">
                        <StepText text={step} names={ingredientNames} className={`text-lg leading-relaxed [overflow-wrap:anywhere] transition-colors duration-300 ${done ? "text-muted-foreground" : ""}`} />
                        {durations.length > 0 && (
                          <div className="no-print mt-3 flex flex-wrap gap-2">
                            {durations.map((d, j) => (
                              <button
                                key={j}
                                onClick={() => start(t("Stap {n}: {label}", { n: i + 1, label: d.label }), d.seconds)}
                                className="inline-flex items-center min-h-11 gap-1.5 rounded-xl bg-tag px-4 text-[17px] font-bold text-on-tag transition hover:brightness-95 active:scale-95"
                              >
                                <Timer className="h-4 w-4" /> {t("Zet timer op {label}", { label: d.label })}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {recipe.steps.length > 0 && doneSteps.size === recipe.steps.length && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="no-print mt-6 flex items-center gap-5 rounded-3xl bg-tag px-6 pt-5 text-on-tag">
                <div className="w-28 shrink-0"><Bietje houding="juich" /></div>
                <div className="pb-5">
                  <p className="font-serif text-3xl">{t("Eet smakelijk!")}</p>
                  <p className="mt-1 text-lg">{t("Alle stappen zijn klaar.")}</p>
                </div>
              </motion.div>
            )}
          </section>

          {recipe.source_type === "tiktok" && recipe.source_url && (
            <section id="video" className="no-print scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold">{t("Video")}</h2>
              <div className="mt-5">
                <TikTokEmbed url={recipe.source_url} author={recipe.tiktok_author} thumbnail={recipe.image_url} />
              </div>
            </section>
          )}

          {recipe.notes && (
            <section className="rounded-3xl bg-bake/60 p-6">
              <h2 className="text-lg font-semibold font-serif text-on-bake">{t("Notities")}</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{recipe.notes}</p>
            </section>
          )}

          <AppTip titel={t("In de app kook ik met je mee")} tekst={t("Dan zet ik dit soort gerechten in je week, met de prijs van jouw winkel erbij.")} />
        </div>
      </div>

      {shared?.after && <div className="mx-auto mt-16 max-w-6xl px-5">{shared.after}</div>}

      {recipe.steps.length > 0 && !cooking && (
        <div className={`no-print fixed inset-x-0 z-30 px-4 pb-3 md:hidden ${hasTabBar ? "bottom-[calc(4.5rem+env(safe-area-inset-bottom))]" : "bottom-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"}`}>
          <button
            onClick={() => setCooking(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary shadow-lg shadow-primary/30"
          >
            <ChefHat className="h-5 w-5" /> {t("Begin met koken")}
          </button>
        </div>
      )}

      <AnimatePresence>
        {cooking && (
          <CookMode
            recipe={recipe}
            ingredients={scaled}
            servings={base ? servings : null}
            doneSteps={doneSteps}
            onToggleStep={(i) => toggle(doneSteps, setDoneSteps, i)}
            onTimer={start}
            onClose={() => setCooking(false)}
            onFinished={onCookFinished}
            finishSlot={finishSlot}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {library && libSheet === "folders" && (
          <Sheet title={t("In welke map?")} onClose={() => setLibSheet(null)}>
            <FolderPicker handlers={library} inFolders={inFolders} setInFolders={setInFolders} />
          </Sheet>
        )}
        {library && libSheet === "cooked" && (
          <Sheet title={t("Heb je dit gemaakt?")} onClose={() => setLibSheet(null)}>
            <CookedQuestion
              count={cooked.count}
              onNo={() => setLibSheet(null)}
              onYes={async () => {
                await markCooked(true);
                setLibSheet(null);
              }}
            />
          </Sheet>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && (
          <ConfirmDialog
            title={t("Recept verwijderen?")}
            text={t("“{title}” wordt voorgoed verwijderd. Dit kun je niet ongedaan maken.", { title: recipe.title })}
            confirm={t("Verwijderen")}
            onCancel={() => setConfirmDelete(false)}
            onConfirm={async () => {
              await onDelete?.();
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Meta({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-2xl px-4 py-2.5 ${strong ? "bg-primary text-on-primary" : "border border-border bg-card"}`}>
      <dt className={`text-xs font-medium ${strong ? "text-on-primary/70" : "text-muted-foreground"}`}>{label}</dt>
      <dd className="flex items-center gap-1.5 font-semibold"><Clock className="h-3.5 w-3.5 opacity-70" />{value}</dd>
    </div>
  );
}

function Check({ on }: { on: boolean }) {
  return (
    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition-colors duration-200 ${on ? "border-accent bg-accent" : "border-border bg-card"}`}>
      <motion.svg viewBox="0 0 12 12" className="h-3.5 w-3.5 text-on-accent">
        <motion.path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.2 }} />
      </motion.svg>
    </span>
  );
}

export function ConfirmDialog({ title, text, confirm, onCancel, onConfirm }: { title: string; text: string; confirm: string; onCancel: () => void; onConfirm: () => Promise<void> }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onCancel]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-center bg-ink-deep/40 p-5 backdrop-blur-sm" onClick={onCancel}>
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        initial={{ scale: 0.94, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-card p-6 shadow-2xl"
      >
        <h2 id="confirm-title" className="font-serif text-2xl font-semibold">{title}</h2>
        <p className="mt-2 text-muted-foreground">{text}</p>
        <div className="mt-6 flex gap-3">
          <button autoFocus onClick={onCancel} className="flex-1 rounded-xl border border-border px-4 py-3 font-semibold transition hover:bg-muted">{t("Annuleren")}</button>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onConfirm();
              setBusy(false);
            }}
            className="flex-1 rounded-xl bg-destructive px-4 py-3 font-semibold text-on-destructive transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? t("Bezig…") : confirm}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
