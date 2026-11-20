"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BookmarkPlus, Check, Loader2 } from "lucide-react";
import { useT } from "@/components/I18nProvider";
import { saveOntdekRecipe } from "../actions";

export function OntdekBanner({ slug, country, savedId }: { slug: string; country: string; savedId: string | null }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="no-print mt-6">
      <p className="text-sm text-muted-foreground">
        {t("Een recept uit {land}, uit de verzameling van Kookboek.", { land: country })}
        {savedId ? "" : ` ${t("Bewaar het om het aan te passen, in je weekmenu te zetten of op je lijst.")}`}
      </p>
      {savedId ? (
        <Link href={`/recepten/${savedId}`} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 font-semibold text-primary transition hover:bg-primary/10">
          <Check className="h-5 w-5" /> {t("Staat in je recepten")} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            const res = await saveOntdekRecipe(slug);
            if (res.id) {
              router.push(`/recepten/${res.id}`);
              router.refresh();
            } else {
              setBusy(false);
              setError(res.error ?? t("Bewaren lukte niet."));
            }
          }}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary shadow-lg shadow-primary/20 transition hover:bg-primary-hover disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <BookmarkPlus className="h-5 w-5" />} {busy ? t("Bezig met bewaren…") : t("Bewaar in mijn recepten")}
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
