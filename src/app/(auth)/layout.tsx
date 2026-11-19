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
          <div className="relative mx-auto mb-auto mt-4 h-[460px] w-80" aria-hidden="true">
            {[
              { t: "Oma's appeltaart", m: "1 u 40 min · Bakken", r: "-6deg", x: "-40px", y: "0px", g: "from-[#f7ecd0] to-[#dcae6a]" },
              { t: "Shakshuka", m: "30 min · Koken", r: "5deg", x: "50px", y: "150px", g: "from-[#f8e1dc] to-[#e79a7f]" },
              { t: "Romige tomatenpasta", m: "25 min · Koken", r: "-2deg", x: "-10px", y: "300px", g: "from-[#e3f1e8] to-[#9fcfb1]" },
            ].map((c) => (
              <div key={c.t} className="absolute left-0 top-0 w-64 rounded-2xl bg-card p-4 text-foreground shadow-2xl" style={{ transform: `translate(${c.x}, ${c.y}) rotate(${c.r})` }}>
                <div className={`h-14 rounded-xl bg-gradient-to-br ${c.g}`} />
                <p className="mt-3 font-serif text-lg font-semibold">{c.t}</p>
                <p className="text-sm text-muted-foreground">{c.m}</p>
              </div>
            ))}
          </div>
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
