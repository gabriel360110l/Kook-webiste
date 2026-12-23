import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { CookieSettingsButton } from "./CookieNotice";

export async function SiteFooter() {
  const t = await getT();
  return (
    <footer className="no-print border-t border-border bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[15px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Kookboek. {t("Zonder reclame, zonder tracking.")}</p>
        <nav aria-label={t("Meer over Kookboek")} className="flex flex-wrap gap-x-5 [&>*]:inline-flex [&>*]:min-h-11 [&>*]:items-center">
          <Link className="hover:text-primary" href="/over">{t("Over")}</Link>
          <Link className="hover:text-primary" href="/voorbeeld">{t("Voorbeeld")}</Link>
          <Link className="hover:text-primary" href="/privacy">{t("Privacy")}</Link>
          <Link className="hover:text-primary" href="/cookies">{t("Cookies")}</Link>
          <Link className="hover:text-primary" href="/voorwaarden">{t("Voorwaarden")}</Link>
          <CookieSettingsButton />
        </nav>
      </div>
    </footer>
  );
}
