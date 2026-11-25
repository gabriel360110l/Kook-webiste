"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { saveProfile } from "@/app/kok/actions";
import { useT } from "@/components/I18nProvider";
import { normalizeUsername } from "@/lib/openbaar";
import type { MyProfile } from "@/lib/openbaar-data";

/** Gebruikersnaam en korte tekst voor je openbare profiel. */
export function PublicProfileForm({ profile }: { profile: MyProfile }) {
  const router = useRouter();
  const t = useT();
  const [username, setUsername] = useState(profile.username ?? "");
  const [bio, setBio] = useState(profile.bio);
  const [hide, setHide] = useState(profile.hide_from_search);
  const [accept, setAccept] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState(profile.username);
  const needsTerms = !profile.public_terms_at;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await saveProfile({ username, bio, hideFromSearch: hide, acceptTerms: accept });
    setSaving(false);
    if (res.error) return setError(t(res.error));
    setUsername(res.username ?? username);
    setCurrent(res.username ?? null);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2000);
  };

  const field = "mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

  return (
    <section id="openbaar" className="scroll-mt-24 rounded-3xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{t("Openbaar profiel")}</h2>
      <p className="mt-1 text-muted-foreground">
        {t("Wil je recepten met iedereen delen? Dan komen ze op je eigen profielpagina. Je recepten blijven privé tot je er zelf één openbaar maakt.")}
      </p>
      {profile.blocked_at && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {t("Je account is geblokkeerd voor openbare recepten: {reason}", { reason: profile.blocked_reason || t("geen reden opgegeven") })}
        </p>
      )}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold">{t("Gebruikersnaam")}</span>
          <span className="mt-1.5 flex items-center rounded-xl border border-border bg-background pl-4 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
            <span aria-hidden="true" className="text-muted-foreground">@</span>
            <input
              value={username}
              onChange={(e) => setUsername(normalizeUsername(e.target.value))}
              maxLength={24}
              autoComplete="off"
              spellCheck={false}
              aria-describedby="naam-uitleg"
              className="w-full bg-transparent py-3 pl-1 pr-4 outline-none"
            />
          </span>
          <span id="naam-uitleg" className="mt-1.5 block text-sm text-muted-foreground">
            {t("Tip: kies een bijnaam, niet je volledige echte naam. Kleine letters, cijfers en _.")}
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{t("Over jou (mag leeg)")}</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} rows={3} placeholder={t("Bijvoorbeeld: thuiskok, gek op stamppot en Italiaans.")} className={field} />
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--primary)]" />
          <span>{t("Mijn profiel en recepten niet laten vinden via Google")}</span>
        </label>
        {needsTerms && (
          <label className="flex items-start gap-3">
            <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--primary)]" />
            <span>
              {t("Ik ben 16 jaar of ouder en ik houd me aan de")}{" "}
              <Link href="/voorwaarden#openbaar" className="font-semibold text-primary underline-offset-4 hover:underline">{t("regels voor openbare recepten")}</Link>.
            </span>
          </label>
        )}
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-70">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
            {saved ? t("Opgeslagen") : t("Opslaan")}
          </button>
          {current && (
            <Link href={`/kok/${current}`} className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
              <ExternalLink className="h-4 w-4" /> {t("Bekijk mijn profiel")}
            </Link>
          )}
        </div>
      </form>
    </section>
  );
}
