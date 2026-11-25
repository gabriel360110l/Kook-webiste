import Link from "next/link";
import { Clock } from "lucide-react";
import { RecipeImage } from "@/components/RecipeImage";
import { Stars } from "@/components/openbaar/Stars";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n-server";
import { formatRating } from "@/lib/reviews";
import type { PublicRecipeCard } from "@/lib/openbaar-data";

/** Rij kaarten met openbare recepten (profielpagina en Ontdek). */
export async function PublicRecipeCards({ recipes, showAuthor = true }: { recipes: PublicRecipeCard[]; showAuthor?: boolean }) {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {recipes.map((r) => {
        const total = totalMinutes(r.prep_minutes, r.cook_minutes);
        return (
          <li key={r.id}>
            <Link
              href={`/recept/${r.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                <span className="block h-full w-full transition-transform duration-700 group-hover:scale-[1.05]">
                  <RecipeImage src={r.image_url} title={r.title} category={r.category} />
                </span>
              </span>
              <span className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                <span className="line-clamp-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-primary sm:text-base">{r.title}</span>
                {r.reviews && r.rating ? (
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <Stars value={Number(r.rating)} className="h-3.5 w-3.5" />
                    <span className="font-semibold tabular-nums">{formatRating(Number(r.rating), locale)}</span>
                    <span className="text-muted-foreground">({r.reviews})</span>
                    <span className="sr-only">{r.reviews === 1 ? t("1 review") : t("{n} reviews", { n: r.reviews })}</span>
                  </span>
                ) : null}
                <span className="mt-auto flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                  {showAuthor ? <span className="truncate">@{r.author}</span> : <span />}
                  {total ? (
                    <span className="flex shrink-0 items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatMinutes(total, locale)}
                    </span>
                  ) : null}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
