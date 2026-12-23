"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/I18nProvider";
import { FOUT, KNOP, VELD } from "@/components/veld";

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
      <h1 className="font-serif text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{t("Nieuw wachtwoord")}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t("Kies een wachtwoord van minstens 8 tekens.")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <input name="password" type="password" required minLength={8} autoComplete="new-password" aria-label={t("Nieuw wachtwoord")} className={VELD} />
        {error && <p role="alert" className={FOUT}>{error}</p>}
        <button disabled={loading} className={KNOP}>
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />} {t("Opslaan")}
        </button>
      </form>
    </div>
  );
}
