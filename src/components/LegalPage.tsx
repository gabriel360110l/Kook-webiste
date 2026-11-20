import { PublicHeader } from "./PublicHeader";
import { SiteFooter } from "./SiteFooter";
import { getLocale, getT } from "@/lib/i18n-server";
import { getUserOrNull } from "@/lib/recipes";

export async function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  const [user, t, locale] = await Promise.all([getUserOrNull(), getT(), getLocale()]);
  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-12">
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t(title)}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{t("Laatst bijgewerkt: {date}", { date: updated })}</p>
        {locale === "en" && (
          <p className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm">This page is only available in Dutch. The Dutch text is the official version.</p>
        )}
        <div lang="nl" className="legal mt-10 space-y-5 text-[17px] leading-relaxed [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_td]:border-t [&_td]:border-border [&_td]:py-2.5 [&_td]:pr-3 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-3 [&_ul]:space-y-2">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
