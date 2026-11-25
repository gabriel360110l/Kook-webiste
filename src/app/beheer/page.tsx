import { notFound, redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getT } from "@/lib/i18n-server";
import { getMyProfile } from "@/lib/openbaar-data";
import { getUserOrNull } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";
import { ReportsClient, type ReportGroup } from "./ReportsClient";

export async function generateMetadata() {
  const t = await getT();
  return { title: `${t("Beheer")} — Kookboek`, robots: { index: false, follow: false } };
}

export default async function BeheerPage() {
  const [user, profile, t] = await Promise.all([getUserOrNull(), getMyProfile(), getT()]);
  if (!user) redirect("/inloggen");
  // Alleen voor beheerders; anderen zien een gewone "niet gevonden".
  if (!profile?.is_admin) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_reports");
  const groups = (data ?? []) as ReportGroup[];
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader name={String(user.user_metadata?.display_name ?? "")} email={user.email ?? ""} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-10">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">{t("Meldingen")}</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          {t("Wat anderen hebben gemeld. Kijk of het echt mis is. Verberg je iets, dan ziet de maker jouw reden. Na 3 meldingen wordt een recept vanzelf tijdelijk verborgen.")}
        </p>
        <ReportsClient groups={groups} />
      </main>
      <SiteFooter />
    </div>
  );
}
