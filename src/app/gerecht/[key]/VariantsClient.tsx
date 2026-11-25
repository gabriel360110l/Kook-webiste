"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, Check, ChefHat, Clock, ExternalLink, EyeOff, Star, Users, X } from "lucide-react";
import { adminHideLink } from "@/app/kok/actions";
import { useLocale, useT } from "@/components/I18nProvider";
import { formatMinutes } from "@/lib/format";
import { Stars } from "@/components/openbaar/Stars";
import { ingredientDiff } from "@/lib/gerecht";
import { formatRating } from "@/lib/reviews";
import { sortByTime, type IndexItem } from "@/lib/zoeken";

const MAX = 3;

export function VariantsClient({ items, isAdmin }: { items: IndexItem[]; isAdmin: boolean }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [sort, setSort] = useState<"beste" | "snelste">("beste");
  const shown = sort === "snelste" ? sortByTime(items) : items;
  const chosen = picked.map((id) => items.find((i) => i.id === id)).filter((i): i is IndexItem => !!i);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX ? p : [...p, id]));

  return (
    <>
      {items.length > 2 && (
        <div className="mt-6 flex gap-2" role="group" aria-label={t("Volgorde")}>
          {(
            [
              ["beste", t("Beste eerst")],
              ["snelste", t("Snelste eerst")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setSort(id)}
              aria-pressed={sort === id}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${sort === id ? "border-primary bg-primary text-on-primary" : "border-border hover:bg-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {shown.map((item) => (
          <VariantRow key={item.id} item={item} picked={picked.includes(item.id)} full={picked.length >= MAX} onToggle={() => toggle(item.id)} canCompare={items.length > 1} isAdmin={isAdmin} />
        ))}
      </ul>

      <AnimatePresence>
        {picked.length > 0 && !comparing && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
          >
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
              <p className="text-sm font-semibold">{t("{n} van {max} gekozen", { n: picked.length, max: MAX })}</p>
              <div className="flex gap-2">
                <button onClick={() => setPicked([])} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted">{t("Wissen")}</button>
                <button
                  onClick={() => setComparing(true)}
                  disabled={picked.length < 2}
                  className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-50"
                >
                  {t("Vergelijk")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{comparing && chosen.length >= 2 && <Compare items={chosen} onClose={() => setComparing(false)} />}</AnimatePresence>
    </>
  );
}

function kindLabel(item: IndexItem, t: ReturnType<typeof useT>) {
  if (item.kind === "recept") return t("Recept van {who}", { who: item.source });
  if (item.kind === "kookboek") return t("Recept van Kookboek");
  return t("Link naar {site}", { site: item.source });
}

function VariantRow({ item, picked, full, onToggle, canCompare, isAdmin }: { item: IndexItem; picked: boolean; full: boolean; onToggle: () => void; canCompare: boolean; isAdmin: boolean }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <li className="flex items-start gap-4 py-4">
      {canCompare && (
        <label className="mt-1 flex shrink-0 cursor-pointer items-center">
          <input type="checkbox" checked={picked} disabled={!picked && full} onChange={onToggle} className="peer sr-only" />
          <span
            aria-hidden="true"
            className={`grid h-6 w-6 place-items-center rounded-md border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-primary/30 peer-disabled:opacity-40 ${picked ? "border-primary bg-primary text-on-primary" : "border-border bg-background"}`}
          >
            {picked && <Check className="h-4 w-4" />}
          </span>
          <span className="sr-only">{t("Vergelijk {title}", { title: item.title })}</span>
        </label>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">{kindLabel(item, t)}</p>
        <p className="mt-0.5 text-lg font-semibold leading-snug">{item.title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {item.rating && item.reviews ? (
            <span className="flex items-center gap-1.5">
              <Stars value={item.rating} className="h-3.5 w-3.5" />
              <span className="font-semibold text-foreground tabular-nums">{formatRating(item.rating, locale)}</span>
              <span>({item.reviews === 1 ? t("1 review") : t("{n} reviews", { n: item.reviews })})</span>
            </span>
          ) : null}
          {item.minutes ? <span className="flex items-center gap-1 tabular-nums"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatMinutes(item.minutes, locale)}</span> : null}
          {item.ingredients ? <span>{t("{n} ingrediënten", { n: item.ingredients.length })}</span> : null}
          {item.kind === "link" ? <span className="flex items-center gap-1"><Bookmark className="h-3.5 w-3.5" aria-hidden="true" /> {item.saves === 1 ? t("1 keer bewaard") : t("{n} keer bewaard", { n: item.saves })}</span> : null}
        </p>
        {isAdmin && item.kind === "link" && (
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await adminHideLink(item.id, "Verborgen door de beheerder");
              router.refresh();
            }}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-destructive"
          >
            <EyeOff className="h-4 w-4" /> {t("Link verbergen (beheer)")}
          </button>
        )}
      </div>
      {item.external ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
          <ExternalLink className="h-4 w-4" /> <span className="hidden sm:inline">{t("Bekijk origineel")}</span><span className="sm:hidden">{t("Origineel")}</span>
        </a>
      ) : (
        <Link href={item.href} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
          <ChefHat className="h-4 w-4" /> {t("Bekijk")}
        </Link>
      )}
    </li>
  );
}

function Compare({ items, onClose }: { items: IndexItem[]; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const withIngredients = items.map((i) => i.ingredients ?? []);
  const diff = ingredientDiff(withIngredients);
  const cols = items.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-deep/40 backdrop-blur-sm sm:items-center sm:p-5" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={t("Varianten vergelijken")}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-[28px] sm:pb-0"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-card px-5 pb-3 pt-4">
          <h2 className="font-serif text-2xl font-semibold">{t("Vergelijken")}</h2>
          <button onClick={onClose} aria-label={t("Sluiten")} className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className={`grid gap-6 px-5 pb-6 ${cols}`}>
          {items.map((item, i) => (
            <section key={item.id} className="border-t-2 border-foreground pt-4">
              <p className="text-sm text-muted-foreground">{kindLabel(item, t)}</p>
              <h3 className="mt-0.5 text-lg font-semibold leading-snug">{item.title}</h3>
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex gap-2"><dt className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t("Tijd")}</dt><dd className="font-semibold">{item.minutes ? formatMinutes(item.minutes, locale) : t("onbekend")}</dd></div>
                <div className="flex gap-2"><dt className="flex items-center gap-1 text-muted-foreground"><Star className="h-3.5 w-3.5" aria-hidden="true" /> {t("Sterren")}</dt><dd className="font-semibold">{item.rating && item.reviews ? `${formatRating(item.rating, locale)} (${item.reviews})` : t("nog geen")}</dd></div>
                <div className="flex gap-2"><dt className="flex items-center gap-1 text-muted-foreground"><Users className="h-3.5 w-3.5" aria-hidden="true" /> {t("Personen")}</dt><dd className="font-semibold">{item.servings ?? t("onbekend")}</dd></div>
              </dl>
              {item.ingredients ? (
                <>
                  <p className="mt-4 text-sm font-semibold">{t("Ingrediënten")}</p>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {diff[i].map((d, k) => (
                      <li key={k} className={d.unique ? "font-semibold text-primary" : ""}>
                        {d.name}
                        {d.unique && <span className="sr-only"> ({t("alleen in deze variant")})</span>}
                      </li>
                    ))}
                  </ul>
                  {diff[i].some((d) => d.unique) && <p className="mt-2 text-xs text-muted-foreground">{t("Groen: alleen in deze variant.")}</p>}
                </>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">{t("De ingrediënten staan op de website van de maker.")}</p>
              )}
              {item.external ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer nofollow ugc" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  <ExternalLink className="h-4 w-4" /> {t("Bekijk origineel")}
                </a>
              ) : (
                <Link href={item.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  <ChefHat className="h-4 w-4" /> {t("Bekijk recept")}
                </Link>
              )}
            </section>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
