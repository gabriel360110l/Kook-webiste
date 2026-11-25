"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminBlockUser, adminDismiss, adminHideRecipe, adminHideReview, adminRestoreRecipe, adminRestoreReview } from "@/app/kok/actions";
import { useLocale, useT } from "@/components/I18nProvider";
import { intlLocale } from "@/lib/i18n";
import { REPORT_REASONS } from "@/lib/openbaar";

export interface ReportGroup {
  target_type: "recept" | "profiel" | "review";
  target_id: string;
  first_at: string;
  count: number;
  reports: { reason: string; details: string; at: string }[];
  recipe: { title: string; hidden_at: string | null; author: string | null; author_id: string } | null;
  profile: { username: string | null; bio: string; blocked_at: string | null } | null;
  review?: { stars: number; body: string; hidden_at: string | null; author: string | null; author_id: string; recipe_id: string; recipe_title: string } | null;
}

export function ReportsClient({ groups }: { groups: ReportGroup[] }) {
  const t = useT();
  if (groups.length === 0) {
    return <p className="mt-10 border-t-2 border-foreground pt-5 text-lg">{t("Geen open meldingen. Mooi zo.")}</p>;
  }
  return (
    <ul className="mt-8 space-y-6">
      {groups.map((g) => (
        <Group key={`${g.target_type}-${g.target_id}`} group={g} />
      ))}
    </ul>
  );
}

function Group({ group: g }: { group: ReportGroup }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = (s: string) => new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(s));
  const label = (id: string) => t(REPORT_REASONS.find((r) => r.id === id)?.label ?? "Iets anders");

  const run = async (fn: () => Promise<{ error?: string }>, needsReason = false) => {
    if (needsReason && !why.trim()) return setError(t("Schrijf een korte reden. De maker ziet die."));
    setBusy(true);
    setError("");
    const res = await fn();
    setBusy(false);
    if (res.error) return setError(t(res.error));
    router.refresh();
  };

  const authorId = g.target_type === "profiel" ? g.target_id : g.target_type === "review" ? g.review?.author_id : g.recipe?.author_id;
  const btn = "rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60";

  return (
    <li className="rounded-3xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {g.target_type === "review" ? (
          <h2 className="text-lg font-semibold">
            {t("Review van @{author}", { author: g.review?.author ?? "?" })}
          </h2>
        ) : g.target_type === "recept" ? (
          <h2 className="text-lg font-semibold">
            <Link href={`/recept/${g.target_id}`} className="underline-offset-4 hover:underline">{g.recipe?.title ?? t("Verwijderd recept")}</Link>
          </h2>
        ) : (
          <h2 className="text-lg font-semibold">
            <Link href={`/kok/${g.profile?.username ?? ""}`} className="underline-offset-4 hover:underline">@{g.profile?.username ?? "?"}</Link>
          </h2>
        )}
        <span className="text-sm text-muted-foreground">{g.count === 1 ? t("1 melding") : t("{n} meldingen", { n: g.count })}</span>
      </div>
      {g.target_type === "recept" && g.recipe?.author && <p className="mt-1 text-sm text-muted-foreground">{t("Recept van")} @{g.recipe.author}</p>}
      {g.review && (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Bij")}{" "}
            <Link href={`/recept/${g.review.recipe_id}#reviews`} className="underline-offset-4 hover:underline">{g.review.recipe_title}</Link>
          </p>
          <p className="mt-2 text-sm font-semibold">{g.review.stars === 1 ? t("1 ster") : t("{n} sterren", { n: g.review.stars })}</p>
          {g.review.body && <p className="mt-1 whitespace-pre-line text-sm">{g.review.body}</p>}
          {g.review.hidden_at && <p className="mt-2 text-sm font-semibold text-destructive">{t("Nu verborgen")}</p>}
        </>
      )}
      {g.recipe?.hidden_at && <p className="mt-2 text-sm font-semibold text-destructive">{t("Nu verborgen")}</p>}
      {g.profile?.bio && <p className="mt-2 whitespace-pre-line text-sm">{g.profile.bio}</p>}

      <ul className="mt-4 space-y-2 border-t border-border pt-3">
        {g.reports.map((r, i) => (
          <li key={i} className="text-sm">
            <span className="font-semibold">{label(r.reason)}</span> <span className="text-muted-foreground">({date(r.at)})</span>
            {r.details && <span className="mt-0.5 block whitespace-pre-line text-muted-foreground">{r.details}</span>}
          </li>
        ))}
      </ul>

      <label className="mt-4 block">
        <span className="text-sm font-semibold">{t("Reden voor de maker (bij verbergen of blokkeren)")}</span>
        <input value={why} onChange={(e) => setWhy(e.target.value)} maxLength={500} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {g.target_type === "review" ? (
          <>
            <button disabled={busy} onClick={() => run(() => adminRestoreReview(g.target_id))} className={`${btn} border border-border hover:bg-muted`}>
              {t("Klopt niet, laten staan")}
            </button>
            <button disabled={busy} onClick={() => run(() => adminHideReview(g.target_id, why), true)} className={`${btn} bg-primary text-on-primary hover:bg-primary-hover`}>
              {t("Review verbergen")}
            </button>
          </>
        ) : g.target_type === "recept" ? (
          <>
            <button disabled={busy} onClick={() => run(() => adminRestoreRecipe(g.target_id))} className={`${btn} border border-border hover:bg-muted`}>
              {t("Klopt niet, laten staan")}
            </button>
            <button disabled={busy} onClick={() => run(() => adminHideRecipe(g.target_id, why), true)} className={`${btn} bg-primary text-on-primary hover:bg-primary-hover`}>
              {t("Recept verbergen")}
            </button>
          </>
        ) : (
          <button disabled={busy} onClick={() => run(() => adminDismiss("profiel", g.target_id))} className={`${btn} border border-border hover:bg-muted`}>
            {t("Klopt niet, laten staan")}
          </button>
        )}
        {authorId && (
          <button disabled={busy} onClick={() => run(() => adminBlockUser(authorId, why), true)} className={`${btn} bg-destructive text-on-destructive hover:opacity-90`}>
            {t("Account blokkeren")}
          </button>
        )}
      </div>
    </li>
  );
}
