"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Globe, Lock } from "lucide-react";
import { setRecipePublic } from "@/app/kok/actions";
import { useT } from "@/components/I18nProvider";

export interface PublishInfo {
  recipeId: string;
  isPublic: boolean;
  /** Reden als de beheerder het recept heeft verborgen. */
  hiddenReason: string | null;
  sourceType: string;
  username: string | null;
  blocked: boolean;
  /** False als de database-update nog niet is gedaan. */
  available: boolean;
}

/** In het deel-venster: het recept openbaar maken voor iedereen, of weer privé. */
export function PublishBox({ info }: { info: PublishInfo }) {
  const t = useT();
  const [isPublic, setIsPublic] = useState(info.isPublic);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/recept/${info.recipeId}` : "";

  if (!info.available) return null;

  const toggle = async () => {
    setBusy(true);
    setError("");
    setProblems([]);
    const res = await setRecipePublic(info.recipeId, !isPublic);
    setBusy(false);
    if (res.problems?.length) return setProblems(res.problems);
    if (res.error) return setError(t(res.error));
    setIsPublic(!isPublic);
  };

  let body: React.ReactNode;
  if (info.blocked) {
    body = <p className="text-muted-foreground">{t("Je account mag geen openbare recepten plaatsen.")}</p>;
  } else if (info.sourceType !== "zelf" && !isPublic) {
    body = <p className="text-muted-foreground">{t("Dit recept komt van een link of TikTok en is daarom van iemand anders. Alleen recepten die je zelf schrijft kun je openbaar maken.")}</p>;
  } else if (!info.username) {
    body = (
      <>
        <p className="text-muted-foreground">{t("Laat iedereen dit recept zien op je eigen profielpagina. Kies daarvoor eerst een gebruikersnaam.")}</p>
        <Link href="/account#openbaar" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 font-semibold transition hover:border-primary/40 hover:text-primary">
          {t("Kies een gebruikersnaam")}
        </Link>
      </>
    );
  } else if (isPublic) {
    body = (
      <>
        {info.hiddenReason ? (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {t("Verborgen door de beheerder: {reason}", { reason: info.hiddenReason })}
          </p>
        ) : (
          <p className="text-muted-foreground">{t("Iedereen kan dit recept vinden op je profiel @{name}. Je notities blijven privé.", { name: info.username })}</p>
        )}
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-background p-1.5 pl-3">
          <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={t("Openbare link")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {
                /* geen klembord */
              }
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-sm font-semibold transition hover:text-primary"
          >
            {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />} {copied ? t("Gekopieerd") : t("Kopieer")}
          </button>
        </div>
        <button onClick={toggle} disabled={busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 font-semibold transition hover:bg-muted disabled:opacity-60">
          <Lock className="h-4 w-4" /> {busy ? t("Bezig…") : t("Weer privé maken")}
        </button>
      </>
    );
  } else {
    body = (
      <>
        <p className="text-muted-foreground">{t("Laat iedereen dit recept zien op je profiel @{name}. Je notities blijven privé. Je kunt het altijd weer privé maken.", { name: info.username })}</p>
        <button onClick={toggle} disabled={busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">
          <Globe className="h-5 w-5" /> {busy ? t("Bezig…") : t("Openbaar maken")}
        </button>
      </>
    );
  }

  return (
    <section aria-labelledby="openbaar-kop" className="mx-5 mb-5 border-t-2 border-foreground pt-4">
      <h3 id="openbaar-kop" className="flex items-center gap-2 font-semibold">
        <Globe className="h-4 w-4 text-primary" /> {isPublic ? t("Openbaar") : t("Openbaar maken")}
      </h3>
      <div className="mt-2">{body}</div>
      {problems.length > 0 && (
        <div role="alert" className="mt-3 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <p className="font-semibold">{t("Nog even aanvullen:")}</p>
          <ul className="mt-1 list-disc pl-5">
            {problems.map((p) => <li key={p}>{t(p)}</li>)}
          </ul>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
    </section>
  );
}
