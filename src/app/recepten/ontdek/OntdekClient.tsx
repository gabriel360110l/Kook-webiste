"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Clock, Fish, Heart, Leaf, Search, X } from "lucide-react";
import { setFavorite } from "../actions";
import { saveOntdekRecipe } from "./actions";
import { useT } from "@/components/I18nProvider";
import { RecipeImage } from "@/components/RecipeImage";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { REGIONS, type Diet, type Region } from "@/lib/ontdek";
import { matchesSearch } from "@/lib/search";
import type { Category } from "@/lib/types";

export type OntdekItem = {
  slug: string;
  title: string;
  country: string;
  region: Region;
  category: Category;
  diet: Diet;
  prep_minutes: number | null;
  cook_minutes: number | null;
  search: string;
  saved: boolean;
  savedId: string | null;
  favorite: boolean;
  image: string;
};

type DietFilter = "alles" | "zonder-vlees" | "vega" | "vegan";
const DIET_FILTERS: { id: DietFilter; label: string }[] = [
  { id: "alles", label: "Alles" },
  { id: "zonder-vlees", label: "Zonder vlees" },
  { id: "vega", label: "Vegetarisch" },
  { id: "vegan", label: "Veganistisch" },
];

function dietOk(d: Diet, f: DietFilter) {
  if (f === "zonder-vlees") return d !== "vlees";
  if (f === "vega") return d === "vega" || d === "vegan";
  if (f === "vegan") return d === "vegan";
  return true;
}

export function OntdekClient({ items, community }: { items: OntdekItem[]; community?: React.ReactNode }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | "alles">("alles");
  const [diet, setDiet] = useState<DietFilter>("alles");
  const [category, setCategory] = useState<Category | "alles">("alles");

  const shown = useMemo(
    () =>
      items.filter(
        (r) =>
          (region === "alles" || r.region === region) &&
          (category === "alles" || r.category === category) &&
          dietOk(r.diet, diet) &&
          (!query.trim() || matchesSearch(r.search, query.trim().toLowerCase())),
      ),
    [items, query, region, diet, category],
  );
  const groups = REGIONS.map((g) => ({ ...g, items: shown.filter((r) => r.region === g.id) })).filter((g) => g.items.length);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-10">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t("Ontdek")}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        {t("{n} recepten uit de hele wereld, allemaal in het Nederlands. Zie je iets lekkers? Bewaar het in je eigen kookboek.", { n: items.length })}
      </p>
      <form action="/zoeken" role="search" className="mt-6 flex max-w-xl gap-2">
        <input
          type="search"
          name="q"
          placeholder={t("Zoek in alle recepten, ook van anderen")}
          aria-label={t("Zoek in alle recepten, ook van anderen")}
          className="min-w-0 flex-1 rounded-2xl border border-border bg-card px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
        <button className="rounded-2xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">{t("Zoek")}</button>
      </form>
      {community}

      <div className="mt-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Zoek op gerecht, land of ingrediënt…")}
            aria-label={t("Ontdek doorzoeken")}
            className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-10 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label={t("Zoekopdracht wissen")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Chips label={t("Werelddeel")} value={region} onChange={setRegion} options={[{ id: "alles", label: t("Overal") }, ...REGIONS.map((r) => ({ id: r.id, label: t(r.label) }))]} />
        <Chips label={t("Wat eet je?")} value={diet} onChange={setDiet} options={DIET_FILTERS.map((d) => ({ id: d.id, label: t(d.label) }))} />
        <Chips label={t("Soort")} value={category} onChange={setCategory} options={[{ id: "alles", label: t("Alles") }, { id: "koken", label: t("Koken") }, { id: "bakken", label: t("Bakken") }]} />
        <p aria-live="polite" className="text-sm text-muted-foreground">{shown.length === 1 ? t("1 recept") : t("{n} recepten", { n: shown.length })}</p>
      </div>

      {groups.length === 0 ? (
        <div className="mt-14 max-w-md">
          <p className="text-2xl font-bold">{t("Niks gevonden")}</p>
          <p className="mt-2 text-muted-foreground">{t("Probeer een ander woord, of zet een filter terug op Alles.")}</p>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`regio-${g.id}`}>
              <h2 id={`regio-${g.id}`} className="flex items-center gap-3 text-2xl font-bold tracking-tight">
                {t(g.label)}
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground tabular-nums">{g.items.length}</span>
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {g.items.map((r) => {
                  const total = totalMinutes(r.prep_minutes, r.cook_minutes);
                  return (
                    <li key={r.slug} className="relative">
                      <HeartButton item={r} />
                      <Link
                        href={`/recepten/ontdek/${r.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
                      >
                        <span className="relative block aspect-[4/3] overflow-hidden">
                          <span className="block h-full w-full transition-transform duration-700 group-hover:scale-[1.05]">
                            <RecipeImage src={r.image} title={r.title} category={r.category} />
                          </span>
                        </span>
                        <span className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                          <span className="line-clamp-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-primary sm:text-base">{r.title}</span>
                          <span className="mt-auto flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                            <span className="flex min-w-0 items-center gap-1">
                              <span className="truncate">{r.country}</span>
                              {r.diet === "vis" && <Fish className="h-3.5 w-3.5 shrink-0" aria-label={t("Vis")} />}
                              {(r.diet === "vega" || r.diet === "vegan") && <Leaf className="h-3.5 w-3.5 shrink-0 text-primary" aria-label={r.diet === "vegan" ? t("Veganistisch") : t("Vegetarisch")} />}
                            </span>
                            {total && (
                              <span className="flex shrink-0 items-center gap-1 tabular-nums">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatMinutes(total)}
                              </span>
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}

function Chips<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 w-full text-sm font-semibold sm:w-24">{label}</span>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`relative rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${on ? "border-primary text-on-primary" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}
          >
            {on && <motion.span layoutId={`chip-${label}`} className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Hartje op de kaart: bewaart het recept als favoriet in je eigen kookboek, zonder het te openen. */
function HeartButton({ item }: { item: OntdekItem }) {
  const t = useT();
  const [id, setId] = useState(item.savedId);
  const [fav, setFav] = useState(item.favorite);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (busy) return;
    setBusy(true);
    const next = !fav;
    setFav(next);
    try {
      let recipeId = id;
      if (!recipeId) {
        const res = await saveOntdekRecipe(item.slug);
        if (!res.id) throw new Error(res.error);
        recipeId = res.id;
        setId(recipeId);
      }
      await setFavorite(recipeId, next);
    } catch {
      setFav(!next);
    } finally {
      setBusy(false);
    }
  }
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={toggle}
      aria-pressed={fav}
      aria-label={fav ? t("{title} uit favorieten halen", { title: item.title }) : t("{title} bewaren als favoriet", { title: item.title })}
      className={`absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center rounded-full bg-card/95 shadow transition hover:scale-105 ${fav ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`}
    >
      <motion.span key={String(fav)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
        <Heart className={`h-5 w-5 ${fav ? "fill-current" : ""}`} />
      </motion.span>
    </motion.button>
  );
}
