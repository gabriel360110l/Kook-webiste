"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BookmarkPlus, Pencil } from "lucide-react";
import { copyPublicRecipe } from "@/app/kok/actions";
import { useT } from "@/components/I18nProvider";
import { ReportButton } from "./ReportButton";

/** Onder de titel van een openbaar recept: bewaren, of (eigen recept) bewerken. */
export function PublicBanner({ id, loggedIn, isOwner }: { id: string; loggedIn: boolean; isOwner: boolean }) {
  const router = useRouter();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (isOwner) {
    return (
      <div className="no-print mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <p className="font-semibold">{t("Dit is je eigen openbare recept. Zo zien anderen het.")}</p>
        <Link href={`/recepten/${id}`} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
          <Pencil className="h-4 w-4" /> {t("Naar mijn recept")}
        </Link>
      </div>
    );
  }

  return (
    <div className="no-print mt-6 space-y-4">
      {loggedIn ? (
        <div>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const res = await copyPublicRecipe(id, window.location.href);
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
      ) : (
        <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4">
          <p className="font-semibold">{t("Bewaar dit recept in je eigen kookboek.")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("Gratis, zonder reclame.")}</p>
          <Link href="/registreren" className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
            {t("Maak je eigen kookboek")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
      <ReportButton targetType="recept" targetId={id} loggedIn={loggedIn} />
    </div>
  );
}
