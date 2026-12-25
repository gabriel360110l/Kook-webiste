"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Check } from "lucide-react";
import { meldAan, type MeldStand } from "@/app/app-melding";
import { useT } from "./I18nProvider";

/** E-mailadres achterlaten voor één mail zodra de app er is. Staat op het gele vlak. */
export function MeldAan() {
  const t = useT();
  const [stand, stuur, bezig] = useActionState<MeldStand, FormData>(meldAan, {});
  const fout = stand.fout === "adres" ? t("Dit e-mailadres klopt niet. Kijk het nog even na.") : stand.fout ? t("Dat lukte niet. Probeer het straks nog een keer.") : "";
  return (
    <div aria-live="polite">
      {stand.klaar ? (
        <p className="flex items-start gap-3 text-left text-xl font-bold"><Check className="mt-0.5 h-7 w-7 shrink-0" strokeWidth={3} aria-hidden="true" /> {t("Gelukt! Je krijgt één mail zodra de app er is.")}</p>
      ) : (
        <form action={stuur} noValidate className="text-left">
          <label htmlFor="meld-email" className="text-lg font-bold">{t("Je e-mailadres")}</label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input id="meld-email" name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={stand.email} aria-invalid={!!fout} aria-describedby={fout ? "meld-fout meld-uitleg" : "meld-uitleg"} className="min-h-14 w-full min-w-0 flex-1 rounded-xl border-2 border-on-tag bg-receipt px-4 text-lg text-on-receipt outline-none focus:ring-4 focus:ring-on-tag/30" />
            <button disabled={bezig} className="min-h-14 rounded-xl bg-ink-deep px-6 text-lg font-bold text-on-ink transition hover:opacity-90 disabled:opacity-70">{bezig ? t("Bezig…") : t("Laat het me weten")}</button>
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />
          {fout && <p id="meld-fout" className="mt-2 text-lg font-bold">{fout}</p>}
          <p id="meld-uitleg" className="mt-3">{t("Je krijgt één mail als de app in Google Play staat. Daarna wissen we je adres.")} <Link href="/privacy#app-melding" className="font-semibold underline underline-offset-4">{t("Lees onze privacyverklaring")}</Link></p>
        </form>
      )}
    </div>
  );
}
