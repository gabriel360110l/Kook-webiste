"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/I18nProvider";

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
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-accent/15 text-accent"><MailCheck className="h-8 w-8" /></span>
        <h1 className="mt-6 font-serif text-3xl font-semibold">{t("Kijk in je inbox")}</h1>
        <p className="mt-3 text-muted-foreground">{t("Als er een account bij dit adres hoort, krijg je een link om een nieuw wachtwoord te kiezen.")}</p>
        <Link href="/inloggen" className="mt-6 inline-block font-semibold text-primary hover:underline">{t("Terug naar inloggen")}</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">{t("Wachtwoord vergeten")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Vul je e-mailadres in. We sturen je een link.")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="text-sm font-semibold">{t("E-mailadres")}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
        </div>
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("Stuur link")}
        </button>
      </form>
      <p className="mt-8 text-center text-sm"><Link href="/inloggen" className="font-semibold text-primary hover:underline">{t("Terug naar inloggen")}</Link></p>
    </div>
  );
}
