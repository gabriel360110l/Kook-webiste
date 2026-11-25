"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Check, Download, Loader2, ShieldAlert } from "lucide-react";
import { ConfirmDialog } from "@/components/RecipeView";
import { CookieSettingsButton } from "@/components/CookieNotice";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/I18nProvider";
import type { MyProfile } from "@/lib/openbaar-data";
import { PublicProfileForm } from "./PublicProfileForm";
import { ShareLinksToggle } from "./ShareLinksToggle";

export function AccountClient({ name: initialName, email, profile }: { name: string; email: string; profile: MyProfile | null }) {
  const router = useRouter();
  const t = useT();
  const [name, setName] = useState(initialName);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.auth.updateUser({ data: { display_name: name.trim() } });
    if (user) await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", user.id);
    setSaving(false);
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2000);
  }

  async function deleteAccount() {
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    // Eerst alle foto's weg (in pagina's van 100), daarna het account zelf.
    for (;;) {
      const { data: files } = await supabase.storage.from("recipe-images").list(user.id, { limit: 100 });
      if (!files?.length) break;
      const { error } = await supabase.storage.from("recipe-images").remove(files.map((f) => `${user.id}/${f.name}`));
      if (error) break;
    }
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setConfirm(false);
      return setError(t("Verwijderen lukte niet. Probeer het opnieuw of mail ons."));
    }
    await supabase.auth.signOut();
    router.push("/?verwijderd=1");
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">{t("Je gegevens")}</h2>
        <form onSubmit={saveName} className="mt-4 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold">{t("Naam")}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
          </label>
          <div>
            <span className="text-sm font-semibold">{t("E-mailadres")}</span>
            <p className="mt-1.5 rounded-xl bg-muted px-4 py-3 text-muted-foreground">{email}</p>
          </div>
          <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-70">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
            {saved ? t("Opgeslagen") : t("Opslaan")}
          </button>
        </form>
      </section>

      {profile && <PublicProfileForm profile={profile} />}

      {profile?.share_links !== undefined && <ShareLinksToggle initial={profile.share_links} />}

      {profile?.is_admin && (
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">{t("Beheer")}</h2>
          <p className="mt-1 text-muted-foreground">{t("Bekijk wat anderen hebben gemeld.")}</p>
          <Link href="/beheer" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 font-semibold transition hover:bg-muted">{t("Naar meldingen")}</Link>
        </section>
      )}

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">{t("Je gegevens downloaden")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Een bestand met je account en al je recepten. Handig als back-up of om mee te nemen.")}</p>
        <a href="/api/export" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 font-semibold transition hover:bg-muted">
          <Download className="h-4 w-4" /> {t("Download mijn gegevens")}
        </a>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">{t("Cookies")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Kies opnieuw of TikTok-video's mogen laden.")}</p>
        <div className="mt-3 font-semibold text-primary"><CookieSettingsButton /></div>
      </section>

      <section className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-destructive"><ShieldAlert className="h-5 w-5" /> {t("Account verwijderen")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Je account, al je recepten (ook openbare), je profiel en foto's worden direct en voorgoed gewist.")}</p>
        <button onClick={() => setConfirm(true)} className="mt-4 rounded-xl bg-destructive px-5 py-3 font-semibold text-on-destructive transition hover:opacity-90">{t("Account verwijderen")}</button>
        {error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
      </section>

      <AnimatePresence>
        {confirm && (
          <ConfirmDialog
            title={t("Weet je het zeker?")}
            text={t("Je account en al je recepten worden voorgoed verwijderd. Download eerst je gegevens als je ze wilt bewaren.")}
            confirm={t("Ja, verwijder alles")}
            onCancel={() => setConfirm(false)}
            onConfirm={deleteAccount}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
