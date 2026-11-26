"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Clock, Plus, ShoppingBasket, X } from "lucide-react";
import { RecipeImage } from "@/components/RecipeImage";
import { useToast } from "@/components/Toast";
import { useLocale, useT } from "@/components/I18nProvider";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { matchesPantry, normalizeName, STAPLES } from "@/lib/shopping";
import { addToShopping } from "../../boodschappen/actions";

type PantryRecipe = {
  id: string;
  href: string;
  /** Recept uit Ontdek (niet in je eigen kookboek). */
  ontdek?: boolean;
  title: string;
  image_url: string;
  category: string;
  prep_minutes: number | null;
  cook_minutes: number | null;
  ingredients: string[];
};

const KEY = "kookboek-in-huis-v1";

export function PantryClient({ recipes }: { recipes: PantryRecipe[] }) {
  const [have, setHave] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [staples, setStaples] = useState(true);
  const [withOntdek, setWithOntdek] = useState(true);
  const pool = useMemo(() => (withOntdek ? recipes : recipes.filter((r) => !r.ontdek)), [recipes, withOntdek]);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const toast = useToast();
  const t = useT();
  const locale = useLocale();

  useEffect(() => {
    let start: string[] = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) start = saved.filter((s) => typeof s === "string").slice(0, 40);
    } catch {
      /* geen opslag */
    }
    // Van de boodschappenlijst: /recepten/in-huis?met=kookroom,tomatenpuree (je restjes).
    const met = new URLSearchParams(window.location.search).get("met");
    const extra = (met ?? "")
      .split(",")
      .map((w) => w.trim().toLowerCase().slice(0, 40))
      .filter((w) => w.length > 1 && !start.includes(w))
      .slice(0, 10);
    setHave([...start, ...extra].slice(0, 40));
  }, []);
  const save = (next: string[]) => {
    setHave(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* geen opslag */
    }
  };
  const addWords = (raw: string) => {
    const words = raw
      .split(/[,;\n]+/)
      .map((w) => w.trim().toLowerCase())
      .filter((w) => w.length > 1 && !have.includes(w));
    if (words.length) save([...have, ...words]);
    setText("");
  };

  // Snelle keuzes: wat het vaakst in je eigen recepten voorkomt.
  const suggestions = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of pool)
      for (const i of new Set(r.ingredients.map(normalizeName))) {
        if (!i || i.length > 18 || STAPLES.test(i)) continue;
        count.set(i, (count.get(i) ?? 0) + 1);
      }
    return [...count]
      .sort((a, b) => b[1] - a[1])
      .map(([n]) => n)
      .filter((n) => !have.some((h) => matchesPantry(n, h)))
      .slice(0, 12);
  }, [pool, have]);

  const results = useMemo(() => {
    if (!have.length) return [];
    return pool
      .map((r) => {
        const needed = r.ingredients.filter((i) => i.trim() && !(staples && STAPLES.test(normalizeName(i))));
        const got = needed.filter((i) => have.some((h) => matchesPantry(i, h)));
        const missing = needed.filter((i) => !got.includes(i));
        return { ...r, needed, got, missing };
      })
      .filter((r) => r.got.length > 0)
      .sort((a, b) => a.missing.length - b.missing.length || b.got.length - a.got.length || Number(!!a.ontdek) - Number(!!b.ontdek))
      .slice(0, 40);
  }, [pool, have, staples]);

  const shopMissing = async (r: (typeof results)[number]) => {
    setAdded((s) => new Set(s).add(r.id));
    const res = await addToShopping(r.missing.map((name) => ({ name, quantity: null, unit: "", recipe_id: r.ontdek ? undefined : r.id, recipe_title: r.title })));
    if (res.error) {
      toast({ text: t(res.error) });
      setAdded((s) => {
        const n = new Set(s);
        n.delete(r.id);
        return n;
      });
    } else toast({ text: t(r.missing.length === 1 ? "{n} ding op je lijst" : "{n} dingen op je lijst", { n: r.missing.length }), href: "/boodschappen", action: t("Naar lijst") });
  };

  return (
    <main className="mx-auto max-w-4xl px-5 pb-36 pt-8">
      <Link href="/recepten" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> {t("Alle recepten")}
      </Link>
      <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Wat kan ik maken?")}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{t("Typ wat je in huis hebt. Wij laten zien welke recepten je (bijna) kunt maken.")}</p>

      <section className="mt-8 rounded-3xl border border-border bg-card p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addWords(text);
          }}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background p-2 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10"
        >
          <AnimatePresence initial={false}>
            {have.map((h) => (
              <motion.span
                key={h}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="inline-flex items-center gap-1 rounded-full bg-accent/10 py-1.5 pl-3 pr-1.5 text-sm font-semibold text-accent"
              >
                {h}
                <button type="button" onClick={() => save(have.filter((x) => x !== h))} aria-label={t("{name} weghalen", { name: h })} className="grid h-5 w-5 place-items-center rounded-full transition hover:bg-accent/20">
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
          <input
            value={text}
            onChange={(e) => {
              const v = e.target.value;
              if (/[,;]$/.test(v)) addWords(v);
              else setText(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !text && have.length) save(have.slice(0, -1));
            }}
            placeholder={have.length ? t("Nog iets?") : t("Bijv. kip, rijst, paprika")}
            aria-label={t("Wat heb je in huis?")}
            className="min-w-[160px] flex-1 bg-transparent px-2 py-2 text-[16px] outline-none"
          />
          <button type="submit" disabled={!text.trim()} aria-label={t("Toevoegen")} className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-on-primary transition hover:bg-primary-hover active:scale-90 disabled:opacity-30">
            <Plus className="h-5 w-5" />
          </button>
        </form>

        {suggestions.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-muted-foreground">{t("Snel kiezen")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => save([...have, s])} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium transition hover:border-accent/50 hover:bg-accent/5 hover:text-accent active:scale-95">
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={staples} onChange={(e) => setStaples(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
          {t("Zout, peper, olie, boter, suiker en bloem heb ik altijd")}
        </label>
        <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={withOntdek} onChange={(e) => setWithOntdek(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
          {t("Zoek ook in de recepten uit Ontdek")}
        </label>
      </section>

      {have.length === 0 ? (
        <p className="mt-10 max-w-md text-muted-foreground">
          {t("Begin met een paar dingen uit je koelkast of kastje. Wij laten zien welke recepten je ermee kunt maken, en wat je nog mist.")}
        </p>
      ) : results.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="font-serif text-2xl">{t("Nog geen recept dat past")}</p>
          <p className="mt-2 text-muted-foreground">{t("Voeg meer dingen toe, of probeer een ander woord (bijv. “kip” in plaats van “kipfilet”).")}</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {results.map((r, idx) => {
              const pct = r.needed.length ? r.got.length / r.needed.length : 1;
              const total = totalMinutes(r.prep_minutes, r.cook_minutes);
              const all = r.missing.length === 0;
              return (
                <motion.li
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.3), type: "spring", stiffness: 380, damping: 32 }}
                  className={`overflow-hidden rounded-3xl border bg-card ${all ? "border-accent/40 ring-1 ring-accent/20" : "border-border"}`}
                >
                  <Link href={r.href} className="flex gap-4 p-4">
                    <span className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                      <RecipeImage src={r.image_url} title={r.title} category={r.category} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-serif text-lg font-semibold leading-snug">{r.title}</span>
                      {r.ontdek && <span className="mt-1 block text-xs font-semibold text-muted-foreground">{t("Uit Ontdek")}</span>}
                      {total && (
                        <span className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" /> {formatMinutes(total, locale)}
                        </span>
                      )}
                    </span>
                  </Link>
                  <div className="px-4 pb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className={`font-semibold ${all ? "text-accent" : ""}`}>
                        {all ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-4 w-4" /> {t("Je hebt alles!")}
                          </span>
                        ) : (
                          t("{got} van {n} in huis", { got: r.got.length, n: r.needed.length })
                        )}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
                    </div>
                    {!all && (
                      <div className="mt-3 flex items-end justify-between gap-3">
                        <p className="min-w-0 text-sm text-muted-foreground">
                          {t("Nog nodig:")} <span className="text-foreground">{r.missing.slice(0, 4).join(", ")}{r.missing.length > 4 ? t(" en {n} meer", { n: r.missing.length - 4 }) : ""}</span>
                        </p>
                        <button
                          onClick={() => shopMissing(r)}
                          disabled={added.has(r.id)}
                          aria-label={t("Ontbrekende ingrediënten van {title} op je lijst", { title: r.title })}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-semibold transition hover:border-primary/40 hover:text-primary disabled:border-accent/30 disabled:text-accent"
                        >
                          {added.has(r.id) ? <Check className="h-4 w-4" /> : <ShoppingBasket className="h-4 w-4" />}
                          {added.has(r.id) ? t("Staat erop") : t("Op lijst")}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </main>
  );
}
