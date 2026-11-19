import Link from "next/link";
import { CookieSettingsButton } from "./CookieNotice";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-border bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Kookboek. Zonder reclame, zonder tracking.</p>
        <nav aria-label="Juridisch" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="hover:text-primary" href="/privacy">Privacy</Link>
          <Link className="hover:text-primary" href="/cookies">Cookies</Link>
          <Link className="hover:text-primary" href="/voorwaarden">Voorwaarden</Link>
          <CookieSettingsButton />
        </nav>
      </div>
    </footer>
  );
}
