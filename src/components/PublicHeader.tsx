import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { Logo } from "./Logo";
import { SettingsMenu } from "./SettingsMenu";

export async function PublicHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  const t = await getT();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-transparent bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/zoeken" className="rounded-lg px-3 py-2 transition hover:bg-muted">{t("Zoeken")}</Link>
          <Link href="/over" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">{t("Over")}</Link>
          <Link href="/voorbeeld" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">{t("Voorbeeld")}</Link>
          {loggedIn ? (
            <Link href="/recepten" className="whitespace-nowrap rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary transition hover:bg-primary-hover">
              {t("Mijn recepten")}
            </Link>
          ) : (
            <>
              <Link href="/inloggen" className="rounded-lg px-3 py-2 transition hover:bg-muted">{t("Inloggen")}</Link>
              <Link href="/registreren" className="hidden whitespace-nowrap rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary transition hover:bg-primary-hover sm:block">
                {t("Gratis starten")}
              </Link>
            </>
          )}
          <SettingsMenu />
        </nav>
      </div>
    </header>
  );
}
