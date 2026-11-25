"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChefHat, EyeOff, MessageSquare, Star, Trash2 } from "lucide-react";
import { adminHideReview, deleteReview, replyToReview, saveReview } from "@/app/kok/actions";
import { useLocale, useT } from "@/components/I18nProvider";
import { ReportButton } from "@/components/openbaar/ReportButton";
import { Stars } from "@/components/openbaar/Stars";
import { intlLocale } from "@/lib/i18n";
import type { RecipeReviews, Review } from "@/lib/openbaar-data";
import { REVIEW_BLOCKED, REVIEW_MAX, formatRating, starCounts } from "@/lib/reviews";

type Sort = "nieuw" | "hoog" | "laag";
const PAGE = 10;

export function Reviews({ recipeId, author, data, loggedIn, isAdmin }: { recipeId: string; author: string; data: RecipeReviews; loggedIn: boolean; isAdmin: boolean }) {
  const t = useT();
  const locale = useLocale();
  const [sort, setSort] = useState<Sort>("nieuw");
  const [madeOnly, setMadeOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const all = data.reviews;
  const avg = all.length ? all.reduce((s, r) => s + r.stars, 0) / all.length : 0;
  const made = all.filter((r) => r.made_it).length;
  const counts = starCounts(all);
  const list = useMemo(() => {
    const mine = all.filter((r) => r.is_mine);
    const rest = all.filter((r) => !r.is_mine && (!madeOnly || r.made_it));
    rest.sort((a, b) => (sort === "hoog" ? b.stars - a.stars : sort === "laag" ? a.stars - b.stars : 0) || b.created_at.localeCompare(a.created_at));
    return [...mine, ...rest];
  }, [all, sort, madeOnly]);

  return (
    <section id="reviews" aria-labelledby="reviews-kop" className="scroll-mt-24 border-t-2 border-foreground pt-5">
      <h2 id="reviews-kop" className="font-serif text-3xl font-semibold">{t("Reviews")}</h2>

      <div className="mt-5 grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
        <div>
          {all.length > 0 ? (
            <>
              <p className="flex items-center gap-3">
                <span className="font-serif text-5xl font-semibold tabular-nums">{formatRating(avg, locale)}</span>
                <span>
                  <Stars value={avg} className="h-5 w-5" />
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {all.length === 1 ? t("1 review") : t("{n} reviews", { n: all.length })}
                  </span>
                </span>
              </p>
              <span className="sr-only">{t("{avg} van de 5 sterren", { avg: formatRating(avg, locale) })}</span>
              {made > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-primary">
                  <ChefHat className="h-4 w-4" aria-hidden="true" /> {made === 1 ? t("1 keer gemaakt") : t("{n} keer gemaakt", { n: made })}
                </p>
              )}
              <dl className="mt-4 space-y-1.5">
                {counts.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <dt className="flex w-8 shrink-0 items-center gap-0.5 tabular-nums text-muted-foreground">
                      {5 - i} <Star className="h-3 w-3" fill="currentColor" strokeWidth={0} aria-hidden="true" />
                      <span className="sr-only">{t("sterren")}</span>
                    </dt>
                    <dd className="flex flex-1 items-center gap-2">
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <span className="block h-full rounded-full bg-on-bake" style={{ width: `${(c / all.length) * 100}%` }} />
                      </span>
                      <span className="w-6 text-right tabular-nums text-muted-foreground">{c}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="text-muted-foreground">{t("Nog geen reviews. Heb je het gemaakt? Laat weten hoe het was.")}</p>
          )}
        </div>

        <div className="min-w-0">
          <ReviewForm recipeId={recipeId} data={data} loggedIn={loggedIn} />

          {all.length > 1 && (
            <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label={t("Reviews sorteren")}>
              {(
                [
                  ["nieuw", t("Nieuwste")],
                  ["hoog", t("Hoogste")],
                  ["laag", t("Laagste")],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setSort(id)}
                  aria-pressed={sort === id}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${sort === id ? "border-primary bg-primary text-on-primary" : "border-border hover:bg-muted"}`}
                >
                  {label}
                </button>
              ))}
              {made > 0 && (
                <label className="ml-1 flex cursor-pointer items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={madeOnly} onChange={(e) => setMadeOnly(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                  {t("Alleen wie het gemaakt heeft")}
                </label>
              )}
            </div>
          )}

          {list.length > 0 && (
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {list.slice(0, shown).map((r) => (
                <ReviewItem key={r.id} review={r} recipeId={recipeId} author={author} canReply={data.can_reply} loggedIn={loggedIn} isAdmin={isAdmin} />
              ))}
            </ul>
          )}
          {list.length > shown && (
            <button onClick={() => setShown((n) => n + PAGE)} className="mt-4 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted">
              {t("Meer reviews ({n})", { n: list.length - shown })}
            </button>
          )}
          {all.length > 0 && list.length === 0 && <p className="mt-4 text-muted-foreground">{t("Geen reviews met dit filter.")}</p>}
          <p className="mt-6 text-xs text-muted-foreground">{t("Reviews zijn de mening van de schrijver. Klopt er iets niet? Gebruik Melden.")}</p>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ recipeId, data, loggedIn }: { recipeId: string; data: RecipeReviews; loggedIn: boolean }) {
  const t = useT();
  const router = useRouter();
  const mine = data.mine;
  const [editing, setEditing] = useState(!mine);
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState(mine?.body ?? "");
  const [madeIt, setMadeIt] = useState(mine?.made_it ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (data.blocked === "eigen") return <p className="text-muted-foreground">{t("Dit is je eigen recept. Anderen kunnen hier een review schrijven, en jij kunt antwoorden.")}</p>;
  if (data.blocked && !mine) {
    const link = data.blocked === "login" ? { href: "/inloggen", label: t("Inloggen") } : data.blocked === "profiel_nodig" ? { href: "/account#openbaar", label: t("Naar je account") } : null;
    return (
      <div className="rounded-3xl bg-muted p-5">
        <p>{t(REVIEW_BLOCKED[data.blocked] ?? "Reviewen kan nu niet.")}</p>
        {link && (
          <Link href={link.href} className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
            {link.label}
          </Link>
        )}
      </div>
    );
  }

  if (mine && !editing) {
    return (
      <div className="rounded-3xl bg-muted p-5">
        <p className="font-semibold">{t("Je hebt een review geschreven.")}</p>
        {mine.hidden && <p className="mt-2 text-sm font-semibold text-destructive">{t("Verborgen door de beheerder: {reason}", { reason: mine.hidden_reason || t("geen reden") })}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setEditing(true)} className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:border-primary/40">
            {t("Review aanpassen")}
          </button>
        </div>
      </div>
    );
  }

  const shownStars = hover || stars;
  const labels = [t("Niet lekker"), t("Matig"), t("Prima"), t("Lekker"), t("Heel lekker")];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stars) return setError(t("Kies 1 tot 5 sterren."));
    setBusy(true);
    setError("");
    const res = await saveReview(recipeId, stars, body, madeIt);
    setBusy(false);
    if (res.error) return setError(t(res.error));
    setEditing(false);
    router.refresh();
  };

  const remove = async () => {
    setBusy(true);
    const res = await deleteReview(recipeId);
    setBusy(false);
    if (res.error) return setError(t(res.error));
    setStars(0);
    setBody("");
    setMadeIt(false);
    setEditing(true);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border bg-card p-5">
      <fieldset>
        <legend className="font-semibold">{mine ? t("Je review aanpassen") : t("Schrijf een review")}</legend>
        <div className="mt-3 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-lg p-1 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/30" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="sterren" value={n} checked={stars === n} onChange={() => setStars(n)} className="sr-only" />
              <Star className={`h-8 w-8 transition ${n <= shownStars ? "text-on-bake" : "text-border"}`} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              <span className="sr-only">{n === 1 ? t("1 ster") : t("{n} sterren", { n })}</span>
            </label>
          ))}
          <span className="ml-2 text-sm font-semibold text-muted-foreground" aria-live="polite">{shownStars ? labels[shownStars - 1] : ""}</span>
        </div>
      </fieldset>
      <label className="mt-4 block">
        <span className="text-sm font-semibold">{t("Wat vond je ervan? (mag leeg)")}</span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={REVIEW_MAX}
          rows={3}
          placeholder={t("Bijvoorbeeld: lekker, maar ik deed er minder zout in.")}
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </label>
      <label className="mt-3 flex cursor-pointer items-center gap-3">
        <input type="checkbox" checked={madeIt} onChange={(e) => setMadeIt(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
        <span className="font-medium">{t("Ik heb dit gemaakt")}</span>
      </label>
      <p className="mt-1 pl-8 text-sm text-muted-foreground">{t("Reviews van mensen die het gemaakt hebben tellen zwaarder mee.")}</p>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button disabled={busy || !loggedIn} className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">
          {busy ? t("Bezig…") : mine ? t("Opslaan") : t("Plaats review")}
        </button>
        {mine && (
          <>
            <button type="button" onClick={() => setEditing(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted">
              {t("Annuleren")}
            </button>
            <button type="button" disabled={busy} onClick={remove} className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="h-4 w-4" /> {t("Verwijderen")}
            </button>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{t("Je review staat openbaar op deze pagina, met je gebruikersnaam.")}</p>
    </form>
  );
}

function ReviewItem({ review: r, recipeId, author, canReply, loggedIn, isAdmin }: { review: Review; recipeId: string; author: string; canReply: boolean; loggedIn: boolean; isAdmin: boolean }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState(r.reply);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = (s: string) => new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" }).format(new Date(s));

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await replyToReview(r.id, recipeId, reply);
    setBusy(false);
    if (res.error) return setError(t(res.error));
    setReplying(false);
    router.refresh();
  };

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link href={`/kok/${r.author}`} className="font-semibold underline-offset-4 hover:text-primary hover:underline">@{r.author}</Link>
        {r.is_mine && <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{t("Jouw review")}</span>}
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <Stars value={r.stars} />
        <span className="sr-only">{r.stars === 1 ? t("1 ster") : t("{n} sterren", { n: r.stars })}</span>
        <span>{date(r.created_at)}</span>
        {r.made_it && (
          <span className="inline-flex items-center gap-1 font-semibold text-primary">
            <ChefHat className="h-3.5 w-3.5" aria-hidden="true" /> {t("Gemaakt")}
          </span>
        )}
      </p>
      {r.body && <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed">{r.body}</p>}

      {r.reply && !replying && (
        <div className="mt-3 max-w-prose border-l-2 border-primary/40 pl-4">
          <p className="text-sm font-semibold">{t("Antwoord van @{author}", { author })}</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{r.reply}</p>
        </div>
      )}

      {replying && (
        <form onSubmit={sendReply} className="mt-3 max-w-prose">
          <label className="block">
            <span className="text-sm font-semibold">{t("Je antwoord (leeg laten om weg te halen)")}</span>
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={500} rows={2} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
          </label>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
          <div className="mt-2 flex gap-2">
            <button disabled={busy} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">{busy ? t("Bezig…") : t("Opslaan")}</button>
            <button type="button" onClick={() => setReplying(false)} className="rounded-xl px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-muted">{t("Annuleren")}</button>
          </div>
        </form>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        {canReply && !replying && (
          <button onClick={() => setReplying(true)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary">
            <MessageSquare className="h-4 w-4" /> {r.reply ? t("Antwoord aanpassen") : t("Antwoorden")}
          </button>
        )}
        {!r.is_mine && <ReportButton targetType="review" targetId={r.id} loggedIn={loggedIn} />}
        {isAdmin && !r.is_mine && (
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await adminHideReview(r.id, "Verborgen door de beheerder");
              router.refresh();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-destructive"
          >
            <EyeOff className="h-4 w-4" /> {t("Verbergen (beheer)")}
          </button>
        )}
      </div>
    </li>
  );
}
