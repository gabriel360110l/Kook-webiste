"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BookmarkPlus, Check, Loader2 } from "lucide-react";
import { useT } from "@/components/I18nProvider";
import type { OntdekPhoto } from "@/lib/ontdek";
import { saveOntdekRecipe } from "../actions";

export function OntdekBanner({ slug, country, savedId, photo, gast }: { slug: string; country: string; savedId: string | null; photo: OntdekPhoto | null; gast: boolean }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="no-print mt-6">
      <p className="text-sm text-muted-foreground">
        {t("Een recept uit {land}, uit de verzameling van Kookboek.", { land: country })}
        {savedId || gast ? "" : ` ${t("Bewaar het om het aan te passen, in je weekmenu te zetten of op je lijst.")}`}
      </p>
      {savedId ? (
        <Link href={`/recepten/${savedId}`} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 font-semibold text-primary transition hover:bg-primary/10">
          <Check className="h-5 w-5" /> {t("Staat in je recepten")} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : gast ? (
        <>
          <Link href={`/registreren?next=/recepten/ontdek/${slug}`} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl border border-muted-foreground/60 px-4 font-semibold transition hover:bg-muted">
            <BookmarkPlus className="h-5 w-5" aria-hidden="true" /> {t("Bewaar in mijn recepten")}
          </Link>
          <p className="mt-2 text-[15px] text-muted-foreground">{t("Bewaren kan met een gratis account. Koken kan zonder.")}</p>
        </>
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
      {photo && <PhotoCredit photo={photo} />}
    </div>
  );
}

/** Naamsvermelding voor de foto, zoals de licentie vraagt. */
export function PhotoCredit({ photo }: { photo: OntdekPhoto }) {
  const t = useT();
  return (
    <p className="mt-4 text-xs text-muted-foreground">
      {t("Foto")}:{" "}
      <a href={photo.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">
        {photo.artist || "Wikimedia Commons"}
      </a>
      {photo.license && (
        <>
          {", "}
          {photo.licenseUrl ? (
            <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline underline-offset-2 hover:text-primary">{photo.license}</a>
          ) : (
            photo.license
          )}
        </>
      )}
      {", via Wikimedia Commons"}
    </p>
  );
}
