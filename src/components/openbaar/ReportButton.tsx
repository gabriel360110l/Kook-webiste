"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Check, Flag } from "lucide-react";
import { report } from "@/app/kok/actions";
import { useT } from "@/components/I18nProvider";
import { Sheet } from "@/components/RecipeActions";
import { REPORT_REASONS } from "@/lib/openbaar";

/** "Melden": iedereen met een account kan een recept, profiel of review melden bij de beheerder. */
const TITLE = { recept: "Recept melden", profiel: "Profiel melden", review: "Review melden" } as const;

export function ReportButton({ targetType, targetId, loggedIn }: { targetType: "recept" | "profiel" | "review"; targetId: string; loggedIn: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return setError(t("Kies wat er aan de hand is."));
    setBusy(true);
    setError("");
    const res = await report(targetType, targetId, reason, details);
    setBusy(false);
    if (res.error) return setError(t(res.error));
    setDone(true);
  };

  return (
    <>
      <button data-vrij="" onClick={() => setOpen(true)} className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-destructive">
        <Flag className="h-4 w-4" /> {targetType === "review" ? t("Melden") : t(TITLE[targetType])}
      </button>
      <AnimatePresence>
        {open && (
          <Sheet title={t(TITLE[targetType])} onClose={() => setOpen(false)}>
            <div className="p-5 pt-1">
              {!loggedIn ? (
                <>
                  <p className="text-muted-foreground">{t("Log in om iets te melden. Zo voorkomen we nepmeldingen.")}</p>
                  <Link href="/inloggen" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">
                    {t("Inloggen")}
                  </Link>
                </>
              ) : done ? (
                <div role="status">
                  <p className="flex items-center gap-2 font-semibold"><Check className="h-5 w-5 text-accent" /> {t("Bedankt, we kijken ernaar.")}</p>
                  <p className="mt-2 text-muted-foreground">{t("Je melding is anoniem: de maker ziet niet wie er gemeld heeft.")}</p>
                  <button onClick={() => setOpen(false)} className="mt-5 w-full rounded-xl border border-border px-4 py-3 font-semibold transition hover:bg-muted">{t("Sluiten")}</button>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <fieldset>
                    <legend className="text-muted-foreground">{t("Wat is er aan de hand?")}</legend>
                    <div className="mt-3 space-y-2">
                      {REPORT_REASONS.map((r) => (
                        <label key={r.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${reason === r.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted"}`}>
                          <input type="radio" name="reden" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} className="h-4 w-4 accent-[var(--primary)]" />
                          <span className="font-medium">{t(r.label)}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="mt-4 block">
                    <span className="text-sm font-semibold">{t("Toelichting (mag leeg)")}</span>
                    <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={3} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
                  </label>
                  {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
                  <button disabled={busy} className="mt-5 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">
                    {busy ? t("Bezig…") : t("Melding versturen")}
                  </button>
                </form>
              )}
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}
