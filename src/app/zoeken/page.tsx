import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Search } from "lucide-react";
import { Stars } from "@/components/openbaar/Stars";
import { formatRating } from "@/lib/reviews";
import { PublicHeader } from "@/components/PublicHeader";
import { RecipeImage } from "@/components/RecipeImage";
import { SiteFooter } from "@/components/SiteFooter";
import { formatMinutes } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n-server";
import { getUserOrNull } from "@/lib/recipes";
import { bestRated, searchGroups } from "@/lib/zoeken";
import { getDishGroups } from "@/lib/zoeken-data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: `${t("Zoeken")} — Kookboek`, description: t("Zoek in alle recepten op Kookboek. Elk gerecht één keer, met alle varianten om te vergelijken.") };
}

export default async function ZoekenPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q ?? "").slice(0, 100);
  const [groups, user, t, locale] = await Promise.all([getDishGroups(), getUserOrNull(), getT(), getLocale()]);
  const found = searchGroups(groups, q);
  const shown = found.slice(0, 60);

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader loggedIn={!!user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-10">
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Zoeken")}</h1>
        <p className="mt-3 max-w-xl text-lg text-muted-foreground">{t("Elk gerecht staat er één keer. Tik erop en zie alle varianten naast elkaar.")}</p>

        <form action="/zoeken" role="search" className="mt-8 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder={t("Bijvoorbeeld stamppot, lasagne of courgette")}
              aria-label={t("Zoek een gerecht of ingrediënt")}
              className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
          <button className="rounded-2xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">{t("Zoek")}</button>
        </form>

        <h2 className="mt-10 border-t-2 border-foreground pt-4 font-serif text-2xl font-semibold" aria-live="polite">
          {q
            ? found.length === 1
              ? t("1 gerecht voor “{q}”", { q })
              : t("{n} gerechten voor “{q}”", { n: found.length, q })
            : t("Gerechten met de meeste varianten")}
        </h2>

        {shown.length === 0 ? (
          <p className="mt-4 max-w-xl text-muted-foreground">{t("Niets gevonden. Probeer een ander woord, of zoek op een ingrediënt.")}</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {shown.map((g) => {
              const image = g.items.find((i) => i.image)?.image ?? "";
              const fastest = g.items.reduce<number | null>((m, i) => (i.minutes && (!m || i.minutes < m) ? i.minutes : m), null);
              const n = g.items.length;
              const best = bestRated(g.items);
              return (
                <li key={g.key}>
                  <Link
                    href={`/gerecht/${g.key}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden">
                      <RecipeImage src={image} title={g.name} category={g.items.find((i) => i.category)?.category ?? "koken"} />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                      <span className="line-clamp-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-primary sm:text-base">{g.name}</span>
                      {best?.rating ? (
                        <span className="flex items-center gap-1.5 text-[13px]">
                          <Stars value={best.rating} className="h-3.5 w-3.5" />
                          <span className="font-semibold tabular-nums">{formatRating(best.rating, locale)}</span>
                          <span className="sr-only">{t("beste variant, {n} van de 5 sterren", { n: formatRating(best.rating, locale) })}</span>
                        </span>
                      ) : null}
                      <span className="mt-auto flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                        <span className={n > 1 ? "font-semibold text-primary" : ""}>{n === 1 ? t("1 variant") : t("{n} varianten", { n })}</span>
                        {fastest ? (
                          <span className="flex shrink-0 items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatMinutes(fastest, locale)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {found.length > shown.length && <p className="mt-6 text-muted-foreground">{t("Er zijn er meer. Maak je zoekopdracht preciezer.")}</p>}
      </main>
      <SiteFooter />
    </div>
  );
}
