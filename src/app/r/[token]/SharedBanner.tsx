"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BookmarkPlus } from "lucide-react";
import { copySharedRecipe } from "@/app/recepten/actions";
import { useT } from "@/components/I18nProvider";

export function SharedBanner({ token, loggedIn, author }: { token: string; loggedIn: boolean; author: string }) {
  const router = useRouter();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!loggedIn) {
    return (
      <div className="no-print mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-4">
        <p className="font-semibold">{t("{author} deelde dit recept met je.", { author })}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("Bewaar het in je eigen kookboek. Gratis, zonder reclame.")}</p>
        <Link href="/registreren" className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
          {t("Maak je eigen kookboek")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }
  return (
    <div className="no-print mt-6">
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const res = await copySharedRecipe(token);
          if (res.id) router.push(`/recepten/${res.id}`);
          else {
            setBusy(false);
            setError(t(res.error ?? "Dat lukte niet."));
          }
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary shadow-lg shadow-primary/20 transition hover:bg-primary-hover disabled:opacity-60"
      >
        <BookmarkPlus className="h-5 w-5" /> {busy ? t("Bezig…") : t("Bewaar in mijn kookboek")}
      </button>
      {error && <p className="mt-2 text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
