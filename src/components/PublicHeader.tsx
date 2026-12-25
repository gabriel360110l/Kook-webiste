import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { APP_LINK } from "@/lib/site";
import { DesktopNav } from "./AppNav";
import { Logo } from "./Logo";
import { SettingsMenu } from "./SettingsMenu";

export async function PublicHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  const t = await getT();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-transparent bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-1 text-base font-medium sm:gap-2">
          <DesktopNav gast />
          {loggedIn ? (
            <Link href="/recepten" className="whitespace-nowrap rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary transition hover:bg-primary-hover">
              {t("Mijn recepten")}
            </Link>
          ) : (
            <>
              <Link href="/inloggen" className="rounded-xl px-3 py-2 font-semibold transition hover:bg-muted">{t("Inloggen")}</Link>
              <a href={APP_LINK || "/#app"} className="hidden whitespace-nowrap rounded-xl bg-tag px-4 py-2 font-bold text-on-tag transition hover:brightness-95 sm:block">
                {APP_LINK ? t("Haal de app") : t("De app")}
              </a>
            </>
          )}
          <SettingsMenu />
        </nav>
      </div>
    </header>
  );
}
