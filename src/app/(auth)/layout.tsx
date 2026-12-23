import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SettingsMenu } from "@/components/SettingsMenu";
import { Tafel } from "@/components/Tafel";
import { getT } from "@/lib/i18n-server";
import { TAFEL_FOTOS } from "@/lib/tafel";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-5 pb-6 sm:px-10">
        <header className="flex min-h-16 flex-wrap items-center justify-between">
          <Logo />
          <SettingsMenu />
        </header>
        <main className="flex flex-1 justify-center pb-12 pt-8 lg:items-center">
          <div className="w-full max-w-md">{children}</div>
        </main>
        <footer className="flex flex-wrap justify-center gap-x-5 text-[15px] text-muted-foreground [&>*]:inline-flex [&>*]:min-h-11 [&>*]:items-center">
          <Link href="/privacy" className="hover:text-primary">{t("Privacy")}</Link>
          <Link href="/voorwaarden" className="hover:text-primary">{t("Voorwaarden")}</Link>
          <Link href="/cookies" className="hover:text-primary">{t("Cookies")}</Link>
        </footer>
      </div>
      <aside className="hidden bg-panel text-on-panel lg:flex lg:flex-col lg:justify-center lg:gap-12 lg:p-14">
        <Tafel personen={6} fotos={TAFEL_FOTOS} dekken className="max-w-[min(24rem,42vh)]" />
        <div className="mx-auto w-full max-w-md">
          <p className="font-serif text-4xl font-bold leading-tight">{t("Met een account blijft alles bewaard")}</p>
          <ul className="mt-5 space-y-3 text-lg">
            {[t("Je week en je boodschappenlijst, op elk apparaat"), t("Je eigen recepten: van een link, van een video of zelf geschreven"), t("Gratis en zonder reclame")].map((x) => (
              <li key={x} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-tag" strokeWidth={3} aria-hidden="true" /> {x}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
