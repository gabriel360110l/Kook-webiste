"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Heart, Search, Video, X } from "lucide-react";
import { RecipeImage } from "./RecipeImage";
import { formatMinutes, totalMinutes } from "@/lib/format";
import type { Recipe } from "@/lib/types";

type Item = Recipe & { ingredient_names: string };
type Filter = "alles" | "koken" | "bakken" | "favorieten";
type TimeFilter = 0 | 30 | 60;

export function RecipeGrid({ recipes, initialFilter }: { recipes: Item[]; initialFilter: Filter }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [maxTime, setMaxTime] = useState<TimeFilter>(0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (filter === "favorieten" && !r.favorite) return false;
      if ((filter === "koken" || filter === "bakken") && r.category !== filter) return false;
      const total = totalMinutes(r.prep_minutes, r.cook_minutes);
      if (maxTime && (total === null || total > maxTime)) return false;
      if (!q) return true;
      return `${r.title} ${r.description} ${r.ingredient_names}`.toLowerCase().includes(q);
    });
  }, [recipes, query, filter, maxTime]);

  const counts = {
    alles: recipes.length,
    koken: recipes.filter((r) => r.category === "koken").length,
    bakken: recipes.filter((r) => r.category === "bakken").length,
    favorieten: recipes.filter((r) => r.favorite).length,
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Zoek op naam of ingrediënt…"
            aria-label="Recepten zoeken"
            className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-10 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Zoekopdracht wissen" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex min-w-0 overflow-x-auto rounded-2xl border border-border bg-card p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Soort recept">
            {(["alles", "koken", "bakken", "favorieten"] as Filter[]).map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`relative shrink-0 rounded-xl px-3 py-2 text-sm font-semibold capitalize transition-colors sm:px-3.5 ${filter === f ? "text-on-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {filter === f && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative flex items-center gap-1.5">
                  {f === "favorieten" && <Heart className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span className={f === "favorieten" ? "sr-only sm:not-sr-only" : ""}>{f}</span>
                  <span className={`hidden text-xs sm:inline ${filter === f ? "text-on-primary/70" : "text-muted-foreground/70"}`}>{counts[f]}</span>
                </span>
              </button>
            ))}
          </div>
          <select
            value={maxTime}
            onChange={(e) => setMaxTime(Number(e.target.value) as TimeFilter)}
            aria-label="Maximale tijd"
            className="shrink-0 rounded-2xl border border-border bg-card px-3 py-2.5 text-sm font-semibold outline-none focus:border-primary"
          >
            <option value={0}>Tijd</option>
            <option value={30}>Tot 30 min</option>
            <option value={60}>Tot 1 uur</option>
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-16 text-center text-muted-foreground">
          <p className="font-serif text-2xl text-foreground">Niks gevonden</p>
          <p className="mt-2">Probeer een ander woord of een ander filter.</p>
        </motion.div>
      ) : (
        <motion.ul layout className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((r, i) => (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i * 0.05, 0.35), duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              >
                <RecipeCard recipe={r} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}

function RecipeCard({ recipe: r }: { recipe: Item }) {
  const total = totalMinutes(r.prep_minutes, r.cook_minutes);
  const bakken = r.category === "bakken";
  return (
    <Link
      href={`/recepten/${r.id}`}
      className="group flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-2 pr-4 transition duration-300 ease-out-soft hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 sm:block sm:rounded-3xl sm:p-0 sm:hover:-translate-y-1"
    >
      <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl sm:aspect-[4/3] sm:w-auto sm:rounded-none">
        <div className="h-full w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.05]">
          <RecipeImage src={r.image_url} title={r.title} category={r.category} />
        </div>
        {r.favorite && (
          <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-card/95 text-destructive sm:right-3 sm:top-3 sm:h-8 sm:w-8" aria-label="Favoriet">
            <Heart className="h-3 w-3 fill-current sm:h-4 sm:w-4" />
          </span>
        )}
      </div>
      <div className="min-w-0 py-1 sm:p-4">
        <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug transition-colors group-hover:text-primary">{r.title}</h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className={bakken ? "text-[#92400e]" : "text-primary"}>{bakken ? "Bakken" : "Koken"}</span>
          {total && (
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatMinutes(total)}</span>
          )}
          {r.source_type === "tiktok" && <span className="flex items-center gap-1"><Video className="h-3.5 w-3.5" /> TikTok</span>}
        </div>
      </div>
    </Link>
  );
}
