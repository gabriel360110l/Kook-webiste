"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/I18nProvider";
import { KNOP, LABEL, TEKSTLINK, VELD } from "@/components/veld";

export default function ForgotPasswordPage() {
  const t = useT();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/nieuw-wachtwoord`,
    });
    // Altijd hetzelfde bericht, zodat niemand kan zien welke e-mailadressen een account hebben.
    setLoading(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div>
        <MailCheck className="h-12 w-12 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <h1 className="mt-5 font-serif text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{t("Kijk in je inbox")}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{t("Als er een account bij dit adres hoort, krijg je een link om een nieuw wachtwoord te kiezen.")}</p>
        <Link href="/inloggen" className={`mt-5 ${TEKSTLINK}`}>{t("Terug naar inloggen")}</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{t("Wachtwoord vergeten")}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t("Vul je e-mailadres in. We sturen je een link.")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className={LABEL}>{t("E-mailadres")}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={`mt-1.5 ${VELD}`} />
        </div>
        <button disabled={loading} className={KNOP}>
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />} {t("Stuur link")}
        </button>
      </form>
      <p className="mt-4"><Link href="/inloggen" className={TEKSTLINK}>{t("Terug naar inloggen")}</Link></p>
    </div>
  );
}
