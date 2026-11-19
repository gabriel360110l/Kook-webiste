import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChefHat, Link2, Search, Sun, Timer, Users, Video, X } from "lucide-react";
import { HeroCard } from "@/components/HeroCard";
import { PublicHeader } from "@/components/PublicHeader";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { createClient } from "@/lib/supabase/server";

export default async function WelcomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-secondary/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-[-30%] left-[-10%] h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 md:grid-cols-[1.1fr_1fr] md:pb-28 md:pt-20">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-primary">
                <BookOpen className="h-4 w-4" /> Jouw digitale kookboek
              </p>
              <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Recepten zonder <span className="relative whitespace-nowrap italic text-primary">gedoe<Squiggle /></span>.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Bewaar al je kook- en bakrecepten op één rustige plek. Plak een link van een andere site of een TikTok-video,
                en je recept staat er netjes in. Zonder reclame en zonder lange verhalen.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={user ? "/recepten" : "/registreren"}
                  className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-base font-semibold text-on-primary shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl active:translate-y-0"
                >
                  {user ? "Naar mijn recepten" : "Maak gratis een account"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/voorbeeld"
                  className="inline-flex items-center justify-center rounded-2xl border border-border bg-card px-6 py-3.5 text-base font-semibold transition hover:border-primary/40 hover:bg-muted"
                >
                  Bekijk een voorbeeld
                </Link>
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-accent" /> Gratis · Geen reclame · Je gegevens blijven van jou
              </p>
            </Reveal>
            <HeroCard />
          </div>
        </section>

        {/* Probleem vs oplossing */}
        <section className="border-y border-border bg-card/70">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <Reveal className="max-w-2xl">
              <h2 className="font-serif text-4xl font-semibold tracking-tight">Je kent het wel.</h2>
              <p className="mt-3 text-lg text-muted-foreground">
                Je wilt alleen weten hoeveel bloem erin moet. Maar eerst moet je door een heel levensverhaal scrollen.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <Reveal delay={0.05} className="rounded-3xl border border-border bg-background p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Andere receptensites</p>
                <ul className="mt-5 space-y-3.5">
                  {["Pop-ups en advertenties over het recept heen", "Eerst 2000 woorden over oma's keuken", "Scherm gaat uit met deeg aan je handen", "Hoeveelheden zelf omrekenen", "Recepten kwijt in 40 open tabbladen"].map((t) => (
                    <li key={t} className="flex gap-3 text-muted-foreground">
                      <X className="mt-0.5 h-5 w-5 shrink-0 text-destructive/70" /> <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.12} className="rounded-3xl border-2 border-accent/30 bg-accent/5 p-7">
                <p className="text-sm font-semibold uppercase tracking-wider text-accent">Kookboek</p>
                <ul className="mt-5 space-y-3.5">
                  {["Geen enkele advertentie, nooit", "Ingrediënten en stappen meteen bovenaan", "Kookmodus houdt je scherm aan", "Porties aanpassen met één tik", "Alles op één plek, doorzoekbaar"].map((t) => (
                    <li key={t} className="flex gap-3 font-medium">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-accent" /> <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Drie manieren */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="text-center">
            <h2 className="font-serif text-4xl font-semibold tracking-tight">Drie manieren om een recept toe te voegen</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">Druk op de plus-knop en kies wat je hebt.</p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { icon: ChefHat, title: "Zelf schrijven", text: "Typ je eigen recept of dat van je oma. Eén ingrediënt per regel, klaar.", tone: "bg-primary/10 text-primary" },
              { icon: Link2, title: "Plak een link", text: "Van Allerhande, Leukerecepten of een andere site. Wij vullen alles voor je in.", tone: "bg-secondary/10 text-secondary" },
              { icon: Video, title: "TikTok-video", text: "Bewaar de video bij je recept, zodat je hem terugvindt als je gaat koken.", tone: "bg-accent/10 text-accent" },
            ].map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="group h-full rounded-3xl border border-border bg-card p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${f.tone} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                    <f.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Fotostrook */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-lg font-serif text-4xl font-semibold tracking-tight">Van oma&apos;s appeltaart tot dat ene TikTok-recept.</h2>
            <p className="max-w-sm text-muted-foreground">Koken en bakken, netjes bij elkaar. Met je eigen foto&apos;s, of die van de site waar je het vond.</p>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { src: "/images/appeltaart.jpg", t: "Oma's appeltaart", m: "Bakken · 1 u 40 min" },
              { src: "/images/shakshuka.jpg", t: "Shakshuka", m: "Koken · 30 min" },
              { src: "/images/bananenbrood.jpg", t: "Bananenbrood", m: "Bakken · 1 u 10 min" },
              { src: "/images/pasta.jpg", t: "Romige tomatenpasta", m: "Koken · 25 min" },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 0.08} className={i % 2 === 1 ? "md:translate-y-8" : ""}>
                <figure className="group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10">
                  <div className="aspect-[4/5] overflow-hidden">
                    <img src={p.src} alt={p.t} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  </div>
                  <figcaption className="p-4">
                    <p className="font-serif text-lg font-semibold leading-tight">{p.t}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{p.m}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Koken */}
        <section className="bg-[#22150f] text-[#fbf3e8]">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:items-center">
            <Reveal>
              <h2 className="font-serif text-4xl font-semibold tracking-tight">Gemaakt om mee te koken, niet om te scrollen.</h2>
              <p className="mt-4 text-lg leading-relaxed text-[#fbf3e8]/70">
                Grote letters, stappen die je afvinkt, en timers die je met één tik start. Zet je telefoon tegen de broodtrommel en ga.
              </p>
            </Reveal>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, t: "Porties", d: "Van 4 naar 6 personen, alles rekent mee" },
                { icon: Timer, t: "Timers", d: "Tik op '10 minuten' in een stap" },
                { icon: Search, t: "Zoeken", d: "Vind op naam of ingrediënt" },
                { icon: Sun, t: "Scherm blijft aan", d: "Ook met deeg aan je handen" },
              ].map((x, i) => (
                <Reveal key={x.t} delay={i * 0.06} className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f97316]/15 text-[#fb923c]"><x.icon className="h-5 w-5" /></span>
                  <p className="mt-3 font-semibold">{x.t}</p>
                  <p className="mt-1 text-sm text-[#fbf3e8]/60">{x.d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="relative overflow-hidden rounded-[32px] bg-primary px-8 py-14 text-center text-on-primary sm:px-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/50 blur-3xl" />
            <h2 className="relative font-serif text-4xl font-semibold tracking-tight">Klaar om te beginnen?</h2>
            <p className="relative mx-auto mt-3 max-w-md text-lg text-on-primary/80">Je eerste recept staat er binnen een minuut in.</p>
            <Link
              href={user ? "/recepten" : "/registreren"}
              className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-card px-7 py-3.5 font-semibold text-primary shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              {user ? "Naar mijn recepten" : "Account maken"} <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Squiggle() {
  return (
    <svg viewBox="0 0 200 20" className="absolute -bottom-2 left-0 h-3 w-full text-secondary/60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 14c30-10 60-10 90-2s70 6 106-6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
