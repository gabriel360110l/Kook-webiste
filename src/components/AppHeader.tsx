import Link from "next/link";
import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

export function AppHeader({ name, email }: { name: string; email: string }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo href="/recepten" />
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link href="/recepten" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">Mijn recepten</Link>
          <Link href="/recepten?favorieten=1" className="hidden rounded-lg px-3 py-2 transition hover:bg-muted sm:block">Favorieten</Link>
          <UserMenu name={name} email={email} />
        </nav>
      </div>
    </header>
  );
}
