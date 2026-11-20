"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, CircleCheck, Clock, Dices, Folder, FolderOpen, FolderPlus, Heart, Pencil, Search, SlidersHorizontal, Trash2, Video, X } from "lucide-react";
import { RecipeImage } from "./RecipeImage";
import { Sheet } from "./RecipeActions";
import { ConfirmDialog } from "./RecipeView";
import { useLocale, useT } from "./I18nProvider";
import { useToast } from "./Toast";
import { createFolder, deleteFolder, renameFolder } from "@/app/recepten/actions";
import { DIET_FILTERS, dietLabel, type DietKey } from "@/lib/diet";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { activeFilterCount, emptyFilters, inFolder, matchesFilters, withDiet, type Filters, type Folder as FolderKey } from "@/lib/recipe-filter";
import type { FolderRow, ListedRecipe } from "@/lib/recipes";
import { sortRecipes, type Sort } from "@/lib/sort";

const SORT_KEY = "kookboek:sorteren";
const FILTER_KEY = "kookboek:filters";
const FOLDER_IDEAS = ["Snel doordeweeks", "Wil ik proberen", "Feestjes", "Ontbijt"];

export function RecipeGrid({ recipes, folders: initialFolders, initialFolder }: { recipes: ListedRecipe[]; folders: FolderRow[] | null; initialFolder: FolderKey }) {
  const [filters, setFilters] = useState<Filters>(() => ({ ...emptyFilters(), folder: initialFolder }));
  const [folders, setFolders] = useState(initialFolders);
  const [sort, setSort] = useState<Sort>("nieuwste");
  const [sheet, setSheet] = useState<"filters" | "new" | "rename" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const toast = useToast();
  const t = useT();

  useEffect(() => setFolders(initialFolders), [initialFolders]);

  // Onthoud volgorde en eetfilters op dit apparaat.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (saved === "az" || saved === "snelste" || saved === "nieuwste") setSort(saved);
      const diet = JSON.parse(localStorage.getItem(FILTER_KEY) ?? "[]");
      if (Array.isArray(diet)) {
        const keys = diet.filter((k): k is DietKey => DIET_FILTERS.some((d) => d.key === k));
        if (keys.length) setFilters((f) => ({ ...f, diet: new Set(keys) }));
      }
    } catch {}
  }, []);
  function changeSort(next: Sort) {
    setSort(next);
    try { localStorage.setItem(SORT_KEY, next); } catch {}
  }
  function update(patch: Partial<Filters>) {
    setFilters((f) => {
      const next = { ...f, ...patch };
      if (patch.diet) {
        try { localStorage.setItem(FILTER_KEY, JSON.stringify([...patch.diet])); } catch {}
      }
      return next;
    });
  }
  function openFolder(folder: FolderKey) {
    update({ folder });
    try { window.history.replaceState(null, "", folder === "alle" ? "/recepten" : `/recepten?map=${encodeURIComponent(folder)}`); } catch {}
  }

  // "/" zet de cursor in het zoekveld, zoals op veel sites.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = useMemo(() => recipes.map(withDiet), [recipes]);
  const shown = useMemo(() => sortRecipes(items.filter((r) => matchesFilters(r, filters)), sort), [items, filters, sort]);
  const count = (folder: FolderKey) => items.filter((r) => inFolder(r, folder)).length;
  const current = folders?.find((f) => f.id === filters.folder) ?? null;
  // Een map die niet meer bestaat (bijvoorbeeld verwijderd op een ander apparaat): terug naar alles.
  const folderMissing = !["alle", "favorieten", "gemaakt"].includes(filters.folder) && !current;
  useEffect(() => {
    if (folderMissing && folders) openFolder("alle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderMissing, folders]);

  const active = activeFilterCount(filters);
  const title = filters.folder === "alle" ? t("Alle recepten") : filters.folder === "favorieten" ? t("Favorieten") : filters.folder === "gemaakt" ? t("Gemaakt") : current?.name ?? "";

  function surprise() {
    if (shown.length === 0) return;
    const pick = shown[Math.floor(Math.random() * shown.length)];
    router.push(`/recepten/${pick.id}`);
  }

  const folderNav = (
    <FolderNav
      folders={folders}
      active={filters.folder}
      count={count}
      onOpen={openFolder}
      onNew={() => setSheet("new")}
    />
  );

  return (
    <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">
      {/* Zijbalk op de computer */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-8">
          {folderNav}
          <FilterPanel filters={filters} onChange={update} />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Telefoon en tablet: mappen als rij om te schuiven */}
        <div className="-mx-5 mb-4 lg:hidden">
          <FolderChips folders={folders} active={filters.folder} count={count} onOpen={openFolder} onNew={() => setSheet("new")} />
        </div>

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder={t("Zoek op naam of ingrediënt…")}
              aria-label={t("Recepten zoeken")}
              className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-10 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
            {filters.query && (
              <button onClick={() => update({ query: "" })} aria-label={t("Zoekopdracht wissen")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setSheet("filters")}
            className={`relative flex shrink-0 items-center gap-2 rounded-2xl border px-4 font-semibold transition lg:hidden ${active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:border-primary/40"}`}
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            <span className="max-[380px]:sr-only">{t("Filters")}</span>
            {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-on-primary">{active}<span className="sr-only"> {t("aan")}</span></span>}
          </button>
        </div>

        {active > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 lg:hidden">
            <ActiveChips filters={filters} onChange={update} />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <h2 className="flex min-w-0 items-center gap-2 font-serif text-2xl font-bold">
              {current && <FolderOpen className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />}
              <span className="truncate">{title}</span>
            </h2>
            {current && (
              <div className="flex shrink-0 items-center">
                <button onClick={() => setSheet("rename")} aria-label={t("Map {name} hernoemen", { name: current.name })} title={t("Naam wijzigen")} className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => setConfirmDelete(true)} aria-label={t("Map {name} verwijderen", { name: current.name })} title={t("Map verwijderen")} className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span aria-live="polite" className="whitespace-nowrap text-muted-foreground">{t(shown.length === 1 ? "{n} recept" : "{n} recepten", { n: shown.length })}</span>
            <select
              value={sort}
              onChange={(e) => changeSort(e.target.value as Sort)}
              aria-label={t("Volgorde")}
              className="rounded-xl border border-border bg-card px-2.5 py-1.5 font-semibold text-foreground outline-none focus:border-primary"
            >
              <option value="nieuwste">{t("Nieuwste eerst")}</option>
              <option value="az">{t("A tot Z")}</option>
              <option value="snelste">{t("Snelste eerst")}</option>
            </select>
            {shown.length > 1 && (
              <button onClick={surprise} className="group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 font-semibold text-primary hover:bg-primary/10">
                <Dices className="h-4 w-4 transition-transform duration-300 group-hover:rotate-[20deg]" aria-hidden="true" />
                <span className="max-[420px]:sr-only">{t("Kies voor mij")}</span>
              </button>
            )}
          </div>
        </div>

        {shown.length === 0 ? (
          <EmptyResult filters={filters} folderCount={count(filters.folder)} onReset={() => update({ diet: new Set(), category: "alle", maxTime: 0, query: "" })} />
        ) : (
          <motion.ul layout className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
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

      <AnimatePresence>
        {sheet === "filters" && (
          <Sheet title={t("Filters")} onClose={() => setSheet(null)}>
            <div className="max-h-[70vh] overflow-y-auto px-5 pb-5">
              <FilterPanel filters={filters} onChange={update} hideTitle />
              <button onClick={() => setSheet(null)} className="mt-6 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">
                {t(shown.length === 1 ? "Toon {n} recept" : "Toon {n} recepten", { n: shown.length })}
              </button>
            </div>
          </Sheet>
        )}
        {sheet === "new" && (
          <Sheet title={t("Nieuwe map")} onClose={() => setSheet(null)}>
            <FolderNameForm
              ideas={FOLDER_IDEAS.map((idea) => t(idea)).filter((idea) => !folders?.some((f) => f.name.toLowerCase() === idea.toLowerCase()))}
              submit={t("Map maken")}
              onSubmit={async (name) => {
                const res = await createFolder(name);
                if (res.error || !res.id) return t(res.error ?? "Map maken lukte niet.");
                setFolders((f) => [...(f ?? []), { id: res.id!, name: res.name ?? name }]);
                setSheet(null);
                openFolder(res.id);
                toast({ text: t("Map “{name}” gemaakt. Open een recept en kies “In map”.", { name: res.name ?? name }) });
                router.refresh();
                return null;
              }}
            />
          </Sheet>
        )}
        {sheet === "rename" && current && (
          <Sheet title={t("Naam wijzigen")} onClose={() => setSheet(null)}>
            <FolderNameForm
              initial={current.name}
              submit={t("Opslaan")}
              onSubmit={async (name) => {
                const res = await renameFolder(current.id, name);
                if (res.error) return t(res.error);
                setFolders((f) => (f ?? []).map((x) => (x.id === current.id ? { ...x, name: name.trim() } : x)));
                setSheet(null);
                router.refresh();
                return null;
              }}
            />
          </Sheet>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {confirmDelete && current && (
          <ConfirmDialog
            title={t("Map verwijderen?")}
            text={t("De map “{name}” verdwijnt. De recepten zelf blijven gewoon in je kookboek.", { name: current.name })}
            confirm={t("Map verwijderen")}
            onCancel={() => setConfirmDelete(false)}
            onConfirm={async () => {
              const res = await deleteFolder(current.id);
              setConfirmDelete(false);
              if (res.error) return toast({ text: t(res.error) });
              setFolders((f) => (f ?? []).filter((x) => x.id !== current.id));
              openFolder("alle");
              router.refresh();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

type NavProps = {
  folders: FolderRow[] | null;
  active: FolderKey;
  count: (f: FolderKey) => number;
  onOpen: (f: FolderKey) => void;
  onNew: () => void;
};

const BUILT_IN = [
  { key: "alle", label: "Alle recepten", icon: BookOpen },
  { key: "favorieten", label: "Favorieten", icon: Heart },
  { key: "gemaakt", label: "Gemaakt", icon: CircleCheck },
] as const;

function FolderNav({ folders, active, count, onOpen, onNew }: NavProps) {
  const t = useT();
  const row = (key: string, label: string, Icon: typeof Folder) => {
    const on = active === key;
    return (
      <li key={key}>
        <button
          onClick={() => onOpen(key)}
          aria-current={on ? "page" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${on ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-muted"}`}
        >
          <Icon className={`h-[18px] w-[18px] shrink-0 ${on ? "" : "text-muted-foreground"}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <span className={`text-sm tabular-nums ${on ? "text-primary/80" : "text-muted-foreground"}`}>{count(key)}</span>
        </button>
      </li>
    );
  };
  return (
    <nav aria-label={t("Mappen")}>
      <ul className="space-y-0.5">{BUILT_IN.map((b) => row(b.key, t(b.label), b.icon))}</ul>
      <div className="mt-6 border-t-2 border-foreground pt-4">
        <h2 className="px-3 font-serif text-lg font-bold">{t("Mijn mappen")}</h2>
        {folders === null ? (
          <p className="mt-2 px-3 text-sm text-muted-foreground">{t("Eigen mappen werken na de database-update.")}</p>
        ) : (
          <>
            {folders.length > 0 ? (
              <ul className="mt-2 space-y-0.5">{folders.map((f) => row(f.id, f.name, active === f.id ? FolderOpen : Folder))}</ul>
            ) : (
              <p className="mt-2 px-3 text-sm text-muted-foreground">{t("Maak een map, bijvoorbeeld “Snel doordeweeks” of “Feestjes”.")}</p>
            )}
            <button onClick={onNew} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-primary transition hover:bg-primary/10">
              <FolderPlus className="h-[18px] w-[18px]" aria-hidden="true" /> {t("Nieuwe map")}
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

function FolderChips({ folders, active, count, onOpen, onNew }: NavProps) {
  const t = useT();
  const chip = (key: string, label: string, Icon: typeof Folder) => {
    const on = active === key;
    return (
      <button
        key={key}
        onClick={() => onOpen(key)}
        aria-pressed={on}
        className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${on ? "border-primary bg-primary text-on-primary" : "border-border bg-card hover:border-primary/40"}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className="max-w-[10rem] truncate">{label}</span>
        <span className={`text-xs tabular-nums ${on ? "text-on-primary/75" : "text-muted-foreground"}`}>{count(key)}</span>
      </button>
    );
  };
  return (
    <nav aria-label={t("Mappen")} className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {BUILT_IN.map((b) => chip(b.key, b.key === "alle" ? t("Alles") : t(b.label), b.icon))}
      {folders?.map((f) => chip(f.id, f.name, Folder))}
      {folders !== null && (
        <button onClick={onNew} className="flex shrink-0 items-center gap-2 rounded-full border border-dashed border-primary/50 px-3.5 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10">
          <FolderPlus className="h-4 w-4" aria-hidden="true" /> {t("Nieuwe map")}
        </button>
      )}
    </nav>
  );
}

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onToggle} className="flex w-full items-center justify-between gap-3 rounded-xl py-2 text-left">
      <span className={on ? "font-semibold" : ""}>{label}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-primary" : "bg-border"}`}>
        <motion.span
          className="absolute top-1 h-5 w-5 rounded-full bg-card shadow"
          initial={false}
          animate={{ left: on ? 24 : 4 }}
          transition={{ type: "spring", stiffness: 600, damping: 35 }}
        />
      </span>
    </button>
  );
}

function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-muted-foreground">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={String(o.value)}
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`rounded-xl border px-2.5 py-1.5 text-sm font-semibold transition-colors ${value === o.value ? "border-primary bg-primary text-on-primary" : "border-border bg-card hover:border-primary/40"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function FilterPanel({ filters, onChange, hideTitle }: { filters: Filters; onChange: (p: Partial<Filters>) => void; hideTitle?: boolean }) {
  const toggleDiet = (key: DietKey) => {
    const next = new Set(filters.diet);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange({ diet: next });
  };
  const t = useT();
  const label = dietLabel(filters.diet);
  const active = activeFilterCount(filters);
  return (
    <section aria-label={t("Filters")} className={hideTitle ? "" : "border-t-2 border-foreground pt-4"}>
      {!hideTitle && (
        <div className="flex items-baseline justify-between px-3">
          <h2 className="font-serif text-lg font-bold">{t("Filters")}</h2>
          {active > 0 && (
            <button onClick={() => onChange({ diet: new Set(), category: "alle", maxTime: 0 })} className="text-sm font-semibold text-primary hover:underline">
              Wis filters
            </button>
          )}
        </div>
      )}
      <div className={`space-y-6 ${hideTitle ? "" : "mt-3 px-3"}`}>
        <fieldset>
          <legend className="text-sm font-semibold text-muted-foreground">{t("Wat eet je niet?")}</legend>
          <div className="mt-1">
            {DIET_FILTERS.map((d) => (
              <Switch key={d.key} label={t(d.label)} on={filters.diet.has(d.key)} onToggle={() => toggleDiet(d.key)} />
            ))}
          </div>
          {label && <p className="mt-1 text-sm font-semibold text-primary">{t(label === "Vegan" ? "Je ziet alleen vegan recepten." : "Je ziet alleen vegetarische recepten.")}</p>}
          {filters.diet.size > 0 && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t("We kijken naar de ingrediënten. Heb je een allergie? Lees het recept dan altijd zelf na.")}</p>
          )}
        </fieldset>
        <Segmented
          label={t("Soort")}
          value={filters.category}
          onChange={(category) => onChange({ category })}
          options={[{ value: "alle", label: t("Alles") }, { value: "koken", label: t("Koken") }, { value: "bakken", label: t("Bakken") }]}
        />
        <Segmented
          label={t("Tijd")}
          value={filters.maxTime}
          onChange={(maxTime) => onChange({ maxTime })}
          options={[{ value: 0, label: t("Maakt niet uit") }, { value: 30, label: t("Tot 30 min") }, { value: 60, label: t("Tot 1 uur") }]}
        />
      </div>
    </section>
  );
}

function ActiveChips({ filters, onChange }: { filters: Filters; onChange: (p: Partial<Filters>) => void }) {
  const t = useT();
  const chips: { label: string; remove: () => void }[] = [
    ...DIET_FILTERS.filter((d) => filters.diet.has(d.key)).map((d) => ({
      label: t(d.label),
      remove: () => {
        const next = new Set(filters.diet);
        next.delete(d.key);
        onChange({ diet: next });
      },
    })),
    ...(filters.category !== "alle" ? [{ label: filters.category === "koken" ? t("Koken") : t("Bakken"), remove: () => onChange({ category: "alle" }) }] : []),
    ...(filters.maxTime ? [{ label: filters.maxTime === 30 ? t("Tot 30 min") : t("Tot 1 uur"), remove: () => onChange({ maxTime: 0 }) }] : []),
  ];
  return (
    <>
      {chips.map((c) => (
        <button key={c.label} onClick={c.remove} aria-label={t("Filter {label} uitzetten", { label: c.label })} className="flex items-center gap-1.5 rounded-full bg-primary/10 py-1.5 pl-3 pr-2 text-sm font-semibold text-primary">
          {c.label} <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
    </>
  );
}

function FolderNameForm({ initial = "", ideas = [], submit, onSubmit }: { initial?: string; ideas?: string[]; submit: string; onSubmit: (name: string) => Promise<string | null> }) {
  const [name, setName] = useState(initial);
  const t = useT();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="p-5 pt-1"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim()) return setError(t("Geef je map een naam."));
        setBusy(true);
        setError("");
        const err = await onSubmit(name);
        setBusy(false);
        if (err) setError(err);
      }}
    >
      <label htmlFor="mapnaam" className="text-sm font-semibold">{t("Naam van de map")}</label>
      <input
        id="mapnaam"
        autoFocus
        value={name}
        maxLength={60}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("Bijvoorbeeld: Pasta")}
        className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
      {ideas.length > 0 && !name && (
        <div className="mt-3 flex flex-wrap gap-2">
          {ideas.map((idea) => (
            <button key={idea} type="button" onClick={() => setName(idea)} className="rounded-full border border-border px-3 py-1.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
              {idea}
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-3 text-sm font-medium text-destructive">{error}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">
        {busy ? t("Bezig…") : submit}
      </button>
    </form>
  );
}

function EmptyResult({ filters, folderCount, onReset }: { filters: Filters; folderCount: number; onReset: () => void }) {
  const t = useT();
  let title = "Niks gevonden";
  let text = "Probeer een ander woord of zet een filter uit.";
  if (folderCount === 0 && filters.folder === "gemaakt") {
    title = "Nog niks gemaakt";
    text = "Na de kookmodus vragen we of je het recept hebt gemaakt. Je kunt het ook zelf aanvinken bij een recept.";
  } else if (folderCount === 0 && filters.folder === "favorieten") {
    title = "Nog geen favorieten";
    text = "Tik op het hartje bij een recept om het hier te bewaren.";
  } else if (folderCount === 0 && filters.folder !== "alle") {
    title = "Deze map is nog leeg";
    text = "Open een recept en tik op “In map” om het hier te bewaren.";
  }
  const canReset = folderCount > 0 && (activeFilterCount(filters) > 0 || filters.query);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-10 max-w-md border-t-2 border-foreground pt-6">
      <p className="font-serif text-2xl font-bold">{t(title)}</p>
      <p className="mt-2 text-muted-foreground">{t(text)}</p>
      {canReset && (
        <button onClick={onReset} className="mt-5 rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">
          {t("Wis zoeken en filters")}
        </button>
      )}
    </motion.div>
  );
}

function RecipeCard({ recipe: r }: { recipe: ListedRecipe }) {
  const t = useT();
  const locale = useLocale();
  const total = totalMinutes(r.prep_minutes, r.cook_minutes);
  const bakken = r.category === "bakken";
  const cooked = r.cooked_count ?? 0;
  return (
    <Link
      href={`/recepten/${r.id}`}
      className="group flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-2 pr-4 transition duration-300 ease-out-soft hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 sm:block sm:rounded-3xl sm:p-0"
    >
      <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl sm:aspect-[4/3] sm:w-auto sm:rounded-none">
        <div className="h-full w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.05]">
          <RecipeImage src={r.image_url} title={r.title} category={r.category} />
        </div>
        {r.favorite && (
          <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-card/95 text-destructive sm:right-3 sm:top-3 sm:h-8 sm:w-8" aria-label={t("Favoriet")}>
            <Heart className="h-3 w-3 fill-current sm:h-4 sm:w-4" />
          </span>
        )}
      </div>
      <div className="min-w-0 py-1 sm:p-4">
        <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug transition-colors group-hover:text-primary">{r.title}</h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className={bakken ? "text-on-bake" : "text-primary"}>{bakken ? t("Bakken") : t("Koken")}</span>
          {total && (
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatMinutes(total, locale)}</span>
          )}
          {r.source_type === "tiktok" && <span className="flex items-center gap-1"><Video className="h-3.5 w-3.5" /> TikTok</span>}
          {cooked > 0 && (
            <span className="flex items-center gap-1 text-accent">
              <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" /> {cooked === 1 ? t("Gemaakt") : t("{n}× gemaakt", { n: cooked })}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
