"use client";

import Link from "next/link";
import { useState } from "react";
import { setShareLinks } from "@/app/kok/actions";
import { useT } from "@/components/I18nProvider";

/** Bewaarde links en TikToks anoniem laten meetellen in Zoeken. */
export function ShareLinksToggle({ initial }: { initial: boolean }) {
  const t = useT();
  const [on, setOn] = useState(initial);
  const [error, setError] = useState("");
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{t("Links in Zoeken")}</h2>
      <p className="mt-1 text-muted-foreground">
        {t("Links en TikToks die je bewaart, komen anoniem in")} <Link href="/zoeken" className="font-semibold text-primary underline-offset-4 hover:underline">{t("Zoeken")}</Link>
        {t(": alleen de naam, de website en een link naar het origineel. Niemand ziet dat jij het hebt bewaard.")}
      </p>
      <label className="mt-4 flex items-start gap-3">
        <input
          type="checkbox"
          checked={on}
          onChange={async (e) => {
            const next = e.target.checked;
            setOn(next);
            setError("");
            const res = await setShareLinks(next);
            if (res.error) {
              setOn(!next);
              setError(t(res.error));
            }
          }}
          className="mt-1 h-4 w-4 accent-[var(--primary)]"
        />
        <span>{t("Mijn bewaarde links anoniem laten meetellen")}</span>
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
    </section>
  );
}
