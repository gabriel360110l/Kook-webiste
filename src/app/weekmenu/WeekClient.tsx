"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Clock, Heart, Minus, Plus, Search, ShoppingBasket, Undo2, Users, Wand2, X } from "lucide-react";
import { DatabaseNotice } from "@/components/DatabaseNotice";
import { useLocale, useT } from "@/components/I18nProvider";
import { RecipeImage } from "@/components/RecipeImage";
import { useToast } from "@/components/Toast";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { matchesSearch } from "@/lib/search";
import { fillWeek } from "@/lib/week-fill";
import { addDays, dayName, dayNumber, mondayOf, weekDays, weekLabel } from "@/lib/week";
import { copyPreviousWeek, planRecipe, setPlanServings, shopWeek, unplan } from "./actions";

export type PickRecipe = {
  id: string;
  title: string;
  image_url: string;
  category: string;
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  favorite?: boolean;
};
export type PlanEntry = { id: string; day: string; servings: number | null; recipe: PickRecipe };

const spring = { type: "spring" as const, stiffness: 420, damping: 34 };

export function WeekClient({ monday, today, initial, recipes, missingTable, hasLastWeek }: { monday: string; today: string; initial: PlanEntry[]; recipes: PickRecipe[]; missingTable: boolean; hasLastWeek: boolean }) {
  const [entries, setEntries] = useState(initial);
  const [picking, setPicking] = useState<string | null>(null);
  const [shopping, setShopping] = useState(false);
  const [filling, setFilling] = useState(false);
  const [copying, setCopying] = useState(false);
  const [, startTransition] = useTransition();
  const toast = useToast();
  const t = useT();
  const locale = useLocale();
  const days = weekDays(monday);
  const thisWeek = mondayOf(today) === monday;

  const add = async (day: string, recipe: PickRecipe) => {
    setPicking(null);
    const temp: PlanEntry = { id: `tmp-${Date.now()}`, day, servings: recipe.servings, recipe };
    setEntries((e) => [...e, temp]);
    const res = await planRecipe(day, recipe.id, recipe.servings);
    if (res.id) setEntries((e) => e.map((x) => (x.id === temp.id ? { ...x, id: res.id! } : x)));
    else {
      setEntries((e) => e.filter((x) => x.id !== temp.id));
      toast({ text: t(res.error ?? "Dat lukte niet.") });
    }
  };

  const remove = (entry: PlanEntry) => {
    setEntries((e) => e.filter((x) => x.id !== entry.id));
    if (!entry.id.startsWith("tmp-")) startTransition(() => unplan(entry.id));
  };

  const changeServings = (entry: PlanEntry, delta: number) => {
    const next = Math.max(1, Math.min(99, (entry.servings ?? entry.recipe.servings ?? 2) + delta));
    setEntries((e) => e.map((x) => (x.id === entry.id ? { ...x, servings: next } : x)));
    if (!entry.id.startsWith("tmp-")) startTransition(() => setPlanServings(entry.id, next));
  };

  const suggestions = fillWeek(days, today, entries.map((e) => ({ day: e.day, recipeId: e.recipe.id })), recipes);

  const fill = async () => {
    if (!suggestions.length) return;
    setFilling(true);
    const temps: PlanEntry[] = suggestions.map((s, i) => ({ id: `tmp-fill-${Date.now()}-${i}`, day: s.day, servings: s.recipe.servings, recipe: s.recipe }));
    setEntries((e) => [...e, ...temps]);
    const results = await Promise.all(temps.map((x) => planRecipe(x.day, x.recipe.id, x.recipe.servings)));
    setEntries((e) =>
      e.flatMap((x) => {
        const i = temps.findIndex((y) => y.id === x.id);
        if (i < 0) return [x];
        const id = results[i].id;
        if (!id) return [];
        return [{ ...x, id }];
      }),
    );
    setFilling(false);
    const ok = temps.length - results.filter((r) => !r.id).length;
    toast({ text: ok < temps.length ? t("{ok} van {n} dagen gevuld. Probeer het nog eens.", { ok, n: temps.length }) : t(ok === 1 ? "{n} dag gevuld. Niet goed? Haal er een weg en kies zelf." : "{n} dagen gevuld. Niet goed? Haal er een weg en kies zelf.", { n: ok }) });
  };

  const openDays = days.filter((d) => d >= today && !entries.some((e) => e.day === d)).length;

  const copyLast = async () => {
    setCopying(true);
    const res = await copyPreviousWeek(monday, today);
    setCopying(false);
    if (res.error) return toast({ text: t(res.error) });
    const added = (res.entries ?? []).filter((e) => e.recipes).map((e) => ({ id: e.id, day: e.day, servings: e.servings, recipe: e.recipes as PickRecipe }));
    if (!added.length) return toast({ text: t("Vorige week had niets voor de dagen die nog leeg zijn.") });
    setEntries((e) => [...e, ...added]);
    toast({ text: t(added.length === 1 ? "{n} recept van vorige week overgenomen" : "{n} recepten van vorige week overgenomen", { n: added.length }) });
  };

  const shop = async () => {
    setShopping(true);
    const res = await shopWeek(monday);
    setShopping(false);
    if (res.error) toast({ text: t(res.error) });
    else if (!res.added && !res.merged) toast({ text: t("Deze recepten hebben nog geen ingrediënten.") });
    else toast({ text: t(res.recipes === 1 ? "Ingrediënten van {n} recept staan op je lijst" : "Ingrediënten van {n} recepten staan op je lijst", { n: res.recipes ?? 0 }), href: "/boodschappen", action: t("Naar lijst") });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-36 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Weekmenu")}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/weekmenu?week=${addDays(monday, -7)}`} aria-label={t("Vorige week")} className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card transition hover:border-primary/40 hover:text-primary">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <Link href={thisWeek ? "#" : "/weekmenu"} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold tabular-nums transition ${thisWeek ? "pointer-events-none border-transparent bg-muted" : "border-border bg-card hover:border-primary/40"}`}>
            {weekLabel(monday, locale)}
          </Link>
          <Link href={`/weekmenu?week=${addDays(monday, 7)}`} aria-label={t("Volgende week")} className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card transition hover:border-primary/40 hover:text-primary">
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {missingTable ? (
        <DatabaseNotice />
      ) : (
        <>
          {addDays(monday, 6) >= today && (
            <Link href={`/weekmenu/vullen?week=${monday}`} className="group mt-6 flex items-center gap-4 rounded-3xl bg-tag p-5 text-on-tag">
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-2xl font-bold leading-tight">{t("Vul mijn week met prijzen")}</span>
                <span className="mt-1 block">{t("Kies je winkel en budget. Wij zoeken gerechten die daarbij passen.")}</span>
              </span>
              <ChevronRight className="h-7 w-7 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          )}
          <div className="mt-3 flex flex-col gap-3 rounded-3xl bg-panel px-5 py-4 text-on-panel sm:flex-row sm:items-center sm:justify-between">
            <p className="text-on-panel/90">
              {entries.length === 0
                ? recipes.some((r) => r.category !== "bakken")
                  ? t("Kies per dag wat je gaat eten, of laat de lege dagen voor je vullen. Daarna zet je alles in één keer op je lijst.")
                  : t("Kies per dag wat je gaat eten. Daarna zet je alles in één keer op je boodschappenlijst.")
                : t(entries.length === 1 ? "{n} recept gepland. Alles nodig voor deze week in één tik op je lijst." : "{n} recepten gepland. Alles nodig voor deze week in één tik op je lijst.", { n: entries.length })}
            </p>
            <div className="grid shrink-0 gap-2 sm:flex">
            {(openDays > 0 && (hasLastWeek || suggestions.length > 0)) && (
            <div className="flex gap-2">
            {hasLastWeek && openDays > 0 && (
              <button
                onClick={copyLast}
                disabled={copying}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-on-panel/30 px-3 py-2.5 text-[15px] font-semibold sm:text-base text-on-panel sm:flex-none sm:px-4 transition hover:bg-on-panel/10 disabled:opacity-60"
              >
                <Undo2 className="h-5 w-5 shrink-0" aria-hidden="true" /> {copying ? t("Bezig…") : <><span className="sm:hidden">{t("Vorige week")}</span><span className="hidden sm:inline">{t("Zelfde als vorige week")}</span></>}
              </button>
            )}
            {suggestions.length > 0 && (
              <button
                onClick={fill}
                disabled={filling}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-on-panel/30 px-3 py-2.5 text-[15px] font-semibold sm:text-base text-on-panel sm:flex-none sm:px-4 transition hover:bg-on-panel/10 disabled:opacity-60"
              >
                <Wand2 className="h-5 w-5 shrink-0" aria-hidden="true" /> {filling ? t("Bezig…") : suggestions.length === 1 ? t("Vul lege dag") : t("Vul {n} dagen", { n: suggestions.length })}
              </button>
            )}
            </div>
            )}
            <button
              onClick={shop}
              disabled={!entries.length || shopping}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-card px-4 py-2.5 font-semibold text-primary shadow-sm transition disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <ShoppingBasket className="h-5 w-5" /> {shopping ? t("Bezig…") : t("Zet op boodschappenlijst")}
            </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            {days.map((day) => {
              const list = entries.filter((e) => e.day === day);
              const isToday = day === today;
              const past = day < today;
              return (
                <section
                  key={day}
                  className={`flex flex-col rounded-3xl border p-3 transition-colors lg:grid lg:grid-cols-[132px_1fr_auto] lg:items-center lg:gap-4 lg:p-4 ${isToday ? "border-primary/40 bg-primary/[0.04] ring-1 ring-primary/20" : "border-border bg-card"} ${past ? "[&_img]:opacity-60 [&_img]:grayscale-[40%]" : ""}`}
                >
                  <header className="flex items-baseline justify-between gap-2 px-1.5 pb-2 pt-1 lg:flex-col lg:items-start lg:gap-1 lg:p-0 lg:pl-1">
                    <h2 className="font-semibold capitalize">
                      {dayName(day, "long", locale)}
                    </h2>
                    <span className={`text-sm tabular-nums ${isToday ? "rounded-full bg-primary px-2 py-0.5 font-semibold text-on-primary" : "text-muted-foreground"}`}>{isToday ? t("Vandaag") : dayNumber(day, locale)}</span>
                  </header>
                  <ul className="flex flex-1 flex-col gap-2 lg:flex-row lg:flex-wrap">
                    <AnimatePresence initial={false}>
                      {list.map((e) => (
                        <motion.li key={e.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={spring} className="lg:w-[290px]">
                          <PlannedCard entry={e} onRemove={() => remove(e)} onServings={(d) => changeServings(e, d)} />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <button
                    onClick={() => setPicking(day)}
                    className="mt-2 flex items-center justify-center gap-1.5 rounded-xl border-2 border-dashed lg:mt-0 lg:px-5 border-border py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                  >
                    <Plus className="h-4 w-4" /> {list.length ? t("Nog een") : t("Recept")}
                  </button>
                </section>
              );
            })}
          </div>
        </>
      )}

      <AnimatePresence>{picking && <Picker day={picking} recipes={recipes} onPick={(r) => add(picking, r)} onClose={() => setPicking(null)} />}</AnimatePresence>
    </main>
  );
}

function PlannedCard({ entry, onRemove, onServings }: { entry: PlanEntry; onRemove: () => void; onServings: (delta: number) => void }) {
  const t = useT();
  const locale = useLocale();
  const r = entry.recipe;
  const total = totalMinutes(r.prep_minutes, r.cook_minutes);
  const servings = entry.servings ?? r.servings;
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-background">
      <Link href={`/recepten/${r.id}`} className="flex gap-3 p-2">
        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl">
          <RecipeImage src={r.image_url} title={r.title} category={r.category} />
        </div>
        <div className="min-w-0 py-1">
          <p className="line-clamp-2 pr-7 font-semibold leading-snug">{r.title}</p>
          {total && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" /> {formatMinutes(total, locale)}
            </p>
          )}
        </div>
      </Link>
      {servings ? (
        <div className="flex items-center justify-between gap-1 px-2 pb-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" aria-hidden="true" /> <span>{t("Personen")}</span>
          </span>
          <span className="flex items-center gap-0.5">
            <button onClick={() => onServings(-1)} aria-label={t("Minder personen")} className="grid h-7 w-7 place-items-center rounded-lg bg-muted transition hover:text-primary active:scale-90">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-6 text-center text-sm font-semibold tabular-nums">{servings}</span>
            <button onClick={() => onServings(1)} aria-label={t("Meer personen")} className="grid h-7 w-7 place-items-center rounded-lg bg-muted transition hover:text-primary active:scale-90">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      ) : null}
      <button
        onClick={onRemove}
        aria-label={t("{title} uit weekmenu halen", { title: r.title })}
        className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition hover:text-destructive lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function Picker({ day, recipes, onPick, onClose }: { day: string; recipes: PickRecipe[]; onPick: (r: PickRecipe) => void; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const [q, setQ] = useState("");
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return recipes
      .filter((r) => matchesSearch(r.title, term))
      .sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite));
  }, [q, recipes]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-deep/40 backdrop-blur-sm sm:items-center sm:p-5" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={spring}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-[28px] bg-card shadow-2xl sm:rounded-[28px]"
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-border sm:hidden" />
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
          <h2 id="picker-title" className="font-serif text-2xl font-semibold">
            {t("Wat eten we op")} <span className="capitalize">{dayName(day, "long", locale)}</span>?
          </h2>
          <button onClick={onClose} aria-label={t("Sluiten")} className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5">
          <label className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Zoek een recept")} className="w-full bg-transparent py-3 text-[16px] outline-none" />
          </label>
        </div>
        <ul className="mt-3 flex-1 overflow-y-auto px-3 pb-5">
          {recipes.length === 0 ? (
            <li className="px-2 py-8 text-center text-muted-foreground">
              {t("Je hebt nog geen recepten.")} <Link href="/recepten/nieuw" className="font-semibold text-primary hover:underline">{t("Voeg er een toe")}</Link>.
            </li>
          ) : list.length === 0 ? (
            <li className="px-2 py-8 text-center text-muted-foreground">{t("Niets gevonden voor “{q}”.", { q })}</li>
          ) : (
            list.map((r) => {
              const total = totalMinutes(r.prep_minutes, r.cook_minutes);
              return (
                <li key={r.id}>
                  <button onClick={() => onPick(r)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-muted active:scale-[0.99]">
                    <span className="h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                      <RecipeImage src={r.image_url} title={r.title} category={r.category} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 font-semibold">{r.title}</span>
                      <span className="mt-0.5 flex items-center gap-2 text-sm text-muted-foreground">
                        {r.category === "bakken" ? t("Bakken") : t("Koken")}
                        {total ? <span>{formatMinutes(total, locale)}</span> : null}
                      </span>
                    </span>
                    {r.favorite && <Heart className="h-4 w-4 shrink-0 fill-destructive text-destructive" aria-label={t("Favoriet")} />}
                    <Plus className="h-5 w-5 shrink-0 text-primary" />
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </motion.div>
    </motion.div>
  );
}
