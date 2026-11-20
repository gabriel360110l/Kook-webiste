"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/I18nProvider";

export default function NewPasswordPage() {
  const router = useRouter();
  const t = useT();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    if (password.length < 8) return setError(t("Minstens 8 tekens."));
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(t("Dat lukte niet. Vraag een nieuwe link aan."));
    router.push("/recepten");
  }

  return (
    <div>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">{t("Nieuw wachtwoord")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Kies een wachtwoord van minstens 8 tekens.")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <input name="password" type="password" required minLength={8} autoComplete="new-password" aria-label={t("Nieuw wachtwoord")} className="w-full rounded-xl border border-border bg-card px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
        {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("Opslaan")}
        </button>
      </form>
    </div>
  );
}
