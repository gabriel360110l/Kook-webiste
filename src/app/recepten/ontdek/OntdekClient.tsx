"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, Clock, Fish, Heart, Leaf, Search, X } from "lucide-react";
import { setFavorite } from "../actions";
import { saveOntdekRecipe } from "./actions";
import { useT } from "@/components/I18nProvider";
import { Prijskaartje } from "@/components/Prijskaartje";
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
  /** Ongeveer, per persoon. null = we kennen niet elk ingrediënt. */
  prijs: number | null;
  goedkoop: boolean;
};

type DietFilter = "alles" | "zonder-vlees" | "vega" | "vegan";
const DIET_FILTERS: { id: DietFilter; label: string }[] = [
  { id: "zonder-vlees", label: "Zonder vlees" },
  { id: "vega", label: "Vegetarisch" },
  { id: "vegan", label: "Veganistisch" },
];

const HALF_UUR = 30;

function dietOk(d: Diet, f: DietFilter) {
  if (f === "zonder-vlees") return d !== "vlees";
  if (f === "vega") return d === "vega" || d === "vegan";
  if (f === "vegan") return d === "vegan";
  return true;
}

export function OntdekClient({
  items,
  community,
  gast,
  begin,
}: {
  items: OntdekItem[];
  community?: React.ReactNode;
  gast: boolean;
  /** Filters uit het adres, bijvoorbeeld vanaf de startpagina. */
  begin: { tijd?: string; dieet?: string; soort?: string; prijs?: string };
}) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | "alles">("alles");
  const [snel, setSnel] = useState(begin.tijd === String(HALF_UUR));
  const [diet, setDiet] = useState<DietFilter>(DIET_FILTERS.find((d) => d.id === begin.dieet)?.id ?? "alles");
  const [bakken, setBakken] = useState(begin.soort === "bakken");
  const [goedkoop, setGoedkoop] = useState(begin.prijs === "laag");

  const shown = useMemo(
    () =>
      items.filter(
        (r) =>
          (region === "alles" || r.region === region) &&
          (!bakken || r.category === "bakken") &&
          (!goedkoop || r.goedkoop) &&
          dietOk(r.diet, diet) &&
          (!snel || (totalMinutes(r.prep_minutes, r.cook_minutes) ?? Infinity) <= HALF_UUR) &&
          (!query.trim() || matchesSearch(r.search, query.trim().toLowerCase())),
      ),
    [items, query, region, diet, bakken, snel, goedkoop],
  );
  const gefilterd = !!query.trim() || region !== "alles" || diet !== "alles" || bakken || snel || goedkoop;
  // Wie op prijs zoekt, wil de goedkoopste bovenaan en niet eerst per werelddeel kijken.
  const groups = (
    goedkoop
      ? [{ id: "prijs", kop: t("Goedkoopste eerst"), items: [...shown].sort((a, b) => (a.prijs ?? 0) - (b.prijs ?? 0)) }]
      : REGIONS.map((g) => ({ id: g.id, kop: t(g.label), items: shown.filter((r) => r.region === g.id) }))
  ).filter((g) => g.items.length);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-10">
      <h1 className="font-serif text-4xl font-bold sm:text-5xl">{gast ? t("Recepten") : t("Ontdek")}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        {t("{n} recepten uit de hele wereld, allemaal in het Nederlands.", { n: items.length })} {t("Op het gele kaartje staat ongeveer wat het per persoon kost.")}
      </p>

      <div className="mt-6 space-y-4">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Bijvoorbeeld kip of courgette")}
            aria-label={t("Zoek een gerecht of ingrediënt")}
            className="min-h-14 w-full rounded-xl border border-muted-foreground/60 bg-card pl-12 pr-14 text-lg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label={t("Zoekopdracht wissen")} className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <div role="group" aria-label={t("Kies wat je zoekt")} className="flex flex-wrap gap-2">
          <Knop aan={goedkoop} onClick={() => setGoedkoop(!goedkoop)}>{t("Tot € 2 per persoon")}</Knop>
          <Knop aan={snel} onClick={() => setSnel(!snel)}>{t("Binnen 30 minuten")}</Knop>
          {DIET_FILTERS.map((d) => (
            <Knop key={d.id} aan={diet === d.id} onClick={() => setDiet(diet === d.id ? "alles" : d.id)}>{t(d.label)}</Knop>
          ))}
          <Knop aan={bakken} onClick={() => setBakken(!bakken)}>{t("Bakken")}</Knop>
          <select value={region} onChange={(e) => setRegion(e.target.value as Region | "alles")} aria-label={t("Werelddeel")} className={`min-h-11 rounded-xl border-r-[12px] border-transparent pl-4 pr-1 font-semibold ${region === "alles" ? "bg-muted" : "bg-primary text-on-primary"}`}>
            <option value="alles">{t("Hele wereld")}</option>
            {REGIONS.map((r) => <option key={r.id} value={r.id}>{t(r.label)}</option>)}
          </select>
        </div>
        <p className="flex flex-wrap items-center gap-x-5 text-muted-foreground">
          <span role="status">{shown.length === 1 ? t("1 recept") : t("{n} recepten", { n: shown.length })}</span>
          <Link href={query.trim() ? `/zoeken?q=${encodeURIComponent(query.trim())}` : "/zoeken"} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{t("Zoek ook bij recepten van anderen")}</Link>
        </p>
      </div>
      {!gefilterd && community}

      {groups.length === 0 ? (
        <div className="mt-14 max-w-md">
          <p className="text-2xl font-bold">{t("Niks gevonden")}</p>
          <p className="mt-2 text-muted-foreground">{t("Probeer een ander woord, of zet een keuze uit.")}</p>
        </div>
      ) : (
        <div className="mt-7 space-y-12">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`regio-${g.id}`}>
              <h2 id={`regio-${g.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold tracking-tight [overflow-wrap:anywhere]">
                {g.kop}
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground tabular-nums">{g.items.length}</span>
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 min-[260px]:grid-cols-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {g.items.map((r) => {
                  const total = totalMinutes(r.prep_minutes, r.cook_minutes);
                  return (
                    <li key={r.slug} className="relative">
                      {!gast && <HeartButton item={r} />}
                      <Link
                        href={`/recepten/ontdek/${r.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
                      >
                        <span className="relative block aspect-[4/3] overflow-hidden">
                          <span className="block h-full w-full transition-transform duration-700 group-hover:scale-[1.05]">
                            <RecipeImage src={r.image} title={r.title} category={r.category} />
                          </span>
                          {r.prijs !== null && (
                            <span className="absolute bottom-2.5 left-2.5"><Prijskaartje bedrag={r.prijs} className="text-2xl shadow-md" /> <span className="sr-only">{t("per persoon")}</span></span>
                          )}
                        </span>
                        <span className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                          <span className="line-clamp-2 text-base font-semibold leading-snug transition-colors group-hover:text-primary sm:text-lg">{r.title}</span>
                          <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 text-[15px] text-muted-foreground">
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

function Knop({ aan, onClick, children }: { aan: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={aan} onClick={onClick} className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 font-semibold transition-colors ${aan ? "bg-primary text-on-primary" : "bg-muted hover:text-primary"}`}>
      {aan && <Check className="h-4 w-4" aria-hidden="true" />} {children}
    </button>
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
      className={`absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-card/95 shadow transition hover:scale-105 ${fav ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`}
    >
      <motion.span key={String(fav)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
        <Heart className={`h-5 w-5 ${fav ? "fill-current" : ""}`} />
      </motion.span>
    </motion.button>
  );
}
