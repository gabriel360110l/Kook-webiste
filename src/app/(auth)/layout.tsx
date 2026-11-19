import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/privacy" className="hover:text-primary">Privacy</Link> ·{" "}
          <Link href="/voorwaarden" className="hover:text-primary">Voorwaarden</Link> ·{" "}
          <Link href="/cookies" className="hover:text-primary">Cookies</Link>
        </p>
      </div>
      <aside className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-secondary/60 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent/40 blur-3xl" />
        <div className="relative flex h-full flex-col justify-end p-14 text-on-primary">
          <svg viewBox="0 0 120 120" className="mb-auto h-24 w-24 opacity-90" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M30 70a20 20 0 0 1 7-38 25 25 0 0 1 46 0 20 20 0 0 1 7 38v28H30Z" />
            <path d="M30 84h60" />
          </svg>
          <p className="font-serif text-4xl leading-tight">Al je recepten.<br />Eén rustige plek.</p>
          <ul className="mt-6 space-y-2 text-on-primary/80">
            <li>Geen reclame, geen pop-ups</li>
            <li>Importeer van elke receptensite</li>
            <li>Bewaar TikTok-recepten met de video</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
