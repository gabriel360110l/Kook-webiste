"use client";

import { useMemo, useState } from "react";
import { Languages, Loader2 } from "lucide-react";
import { useLocale, useT } from "./I18nProvider";
import { detectLanguage, LANG_NAMES, type TranslatableRecipe } from "@/lib/translate";

/** Laat een knop zien als het recept in het formulier niet in het Nederlands lijkt. */
export function TranslateBar({ text, getRecipe, onTranslated }: { text: string; getRecipe: () => TranslatableRecipe; onTranslated: (r: TranslatableRecipe, note: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const lang = useMemo(() => detectLanguage(text), [text]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // In het Engels hoeft een Engels recept niet naar het Nederlands.
  if (lang === "nl" || lang === "other" || (locale === "en" && lang === "en")) return null;

  async function run() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipe: getRecipe() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("Vertalen lukte niet."));
      onTranslated(data.recipe, data.translation?.text ?? t("Vertaald naar het Nederlands."));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Vertalen lukte niet."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm">
        {t("Dit recept lijkt in {taal}.", { taal: t(LANG_NAMES[lang]) })}
        {error && <span role="alert" className="mt-1 block font-medium text-destructive">{error}</span>}
      </p>
      <button type="button" onClick={run} disabled={busy} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-70">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
        {busy ? t("Bezig met vertalen…") : t("Vertaal naar Nederlands")}
      </button>
    </div>
  );
}
