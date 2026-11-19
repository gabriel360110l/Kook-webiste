import Link from "next/link";
import { Logo } from "./Logo";

export function PublicHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-transparent bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/over" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">Over</Link>
          <Link href="/voorbeeld" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">Voorbeeld</Link>
          {loggedIn ? (
            <Link href="/recepten" className="rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary transition hover:bg-primary-hover">
              Mijn recepten
            </Link>
          ) : (
            <>
              <Link href="/inloggen" className="rounded-lg px-3 py-2 transition hover:bg-muted">Inloggen</Link>
              <Link href="/registreren" className="rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary transition hover:bg-primary-hover">
                Gratis starten
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
