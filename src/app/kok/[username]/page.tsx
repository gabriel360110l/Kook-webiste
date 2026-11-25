import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PublicRecipeCards } from "@/components/openbaar/PublicRecipeCards";
import { ReportButton } from "@/components/openbaar/ReportButton";
import { getLocale, getT } from "@/lib/i18n-server";
import { intlLocale } from "@/lib/i18n";
import { getPublicProfile } from "@/lib/openbaar-data";
import { getUserOrNull } from "@/lib/recipes";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const [p, t] = await Promise.all([getPublicProfile((await params).username), getT()]);
  if (!p) return { title: `${t("Profiel niet gevonden")} — Kookboek`, robots: { index: false } };
  return {
    title: `@${p.username} — Kookboek`,
    description: p.bio || t("Recepten van @{name} op Kookboek.", { name: p.username }),
    robots: p.noindex ? { index: false, follow: false } : undefined,
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const [profile, user, t, locale] = await Promise.all([getPublicProfile(username), getUserOrNull(), getT(), getLocale()]);
  if (!profile) notFound();
  const since = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric" }).format(new Date(profile.since));
  const n = profile.recipes.length;
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader loggedIn={!!user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary text-2xl font-bold uppercase text-on-primary">
              {profile.username.slice(0, 1)}
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">@{profile.username}</h1>
              <p className="mt-1 text-muted-foreground">{t("Op Kookboek sinds {date}", { date: since })}</p>
            </div>
          </div>
          {profile.is_me ? (
            <Link href="/account#openbaar" className="inline-flex items-center gap-1.5 self-start rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary sm:self-auto">
              <Pencil className="h-4 w-4" /> {t("Profiel aanpassen")}
            </Link>
          ) : null}
        </header>
        {profile.bio && <p className="mt-5 max-w-2xl whitespace-pre-line text-lg leading-relaxed">{profile.bio}</p>}

        <section className="mt-10" aria-labelledby="recepten-kop">
          <h2 id="recepten-kop" className="border-t-2 border-foreground pt-4 font-serif text-2xl font-semibold">
            {n === 1 ? t("1 openbaar recept") : t("{n} openbare recepten", { n })}
          </h2>
          {n === 0 ? (
            <p className="mt-4 max-w-xl text-muted-foreground">
              {profile.is_me ? t("Je hebt nog geen openbare recepten. Open een eigen recept en kies Delen, Openbaar maken.") : t("Nog geen openbare recepten.")}
            </p>
          ) : (
            <div className="mt-6"><PublicRecipeCards recipes={profile.recipes} showAuthor={false} /></div>
          )}
        </section>

        {!profile.is_me && (
          <div className="mt-10">
            <ReportButton targetType="profiel" targetId={profile.id} loggedIn={!!user} />
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
