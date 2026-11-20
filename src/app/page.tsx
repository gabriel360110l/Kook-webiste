import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChefHat, Link2, Refrigerator, ShoppingBasket, Sun, Timer, Users, Video } from "lucide-react";
import { HeroCard } from "@/components/HeroCard";
import { HeroTitle } from "@/components/HeroTitle";
import { PublicHeader } from "@/components/PublicHeader";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { getT } from "@/lib/i18n-server";
import { createClient } from "@/lib/supabase/server";

export default async function WelcomePage() {
  const [supabase, t] = await Promise.all([createClient(), getT()]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 md:grid-cols-[1.1fr_1fr] md:pb-28 md:pt-20">
            <Reveal>
              <HeroTitle />
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
                {t("Plak een link van een receptensite of TikTok. Wij halen de ingrediënten en stappen eruit, zonder pop-ups en zonder lang verhaal ervoor.")}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={user ? "/recepten" : "/registreren"}
                  className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-7 py-4 text-base font-semibold text-on-primary shadow-lg shadow-primary/25 transition hover:bg-primary-hover hover:shadow-xl"
                >
                  {user ? t("Naar mijn recepten") : t("Maak gratis een account")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/voorbeeld"
                  className="inline-flex items-center justify-center rounded-2xl border border-border bg-card px-6 py-3.5 text-base font-semibold transition hover:border-primary/40 hover:bg-muted"
                >
                  {t("Bekijk een voorbeeld")}
                </Link>
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-accent" /> {t("Gratis, zonder reclame. Je gegevens blijven van jou.")}
              </p>
            </Reveal>
            <HeroCard />
          </div>
        </section>

        {/* Drie manieren */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <Reveal>
            <h2 className="font-serif text-4xl font-semibold tracking-tight">{t("Drie manieren om een recept toe te voegen")}</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">{t("Druk op de plus-knop en kies wat je hebt.")}</p>
          </Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              { icon: ChefHat, title: t("Zelf schrijven"), text: t("Typ je eigen recept of dat van je oma. Eén ingrediënt per regel, klaar.") },
              { icon: Link2, title: t("Plak een link"), text: t("Van Allerhande, Leukerecepten of een andere site. Wij vullen alles voor je in.") },
              { icon: Video, title: t("TikTok-video"), text: t("Bewaar de video bij je recept, zodat je hem terugvindt als je gaat koken.") },
            ].map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="h-full border-t-2 border-foreground pt-5">
                  <f.icon className="h-6 w-6 text-primary" />
                  <h3 className="mt-4 font-serif text-2xl font-bold">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Fotostrook */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-lg font-serif text-4xl font-semibold tracking-tight">{t("Van oma's appeltaart tot dat ene TikTok-recept.")}</h2>
            <p className="max-w-sm text-muted-foreground">{t("Koken en bakken, netjes bij elkaar. Met je eigen foto's, of die van de site waar je het vond.")}</p>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { src: "/images/appeltaart.jpg", t: t("Oma's appeltaart"), m: t("Bakken"), d: t("1 u 40 min") },
              { src: "/images/shakshuka.jpg", t: "Shakshuka", m: t("Koken"), d: "30 min" },
              { src: "/images/bananenbrood.jpg", t: t("Bananenbrood"), m: t("Bakken"), d: t("1 u 10 min") },
              { src: "/images/pasta.jpg", t: t("Romige tomatenpasta"), m: t("Koken"), d: "25 min" },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 0.08} >
                <figure className="overflow-hidden rounded-3xl border border-border bg-card">
                  <div className="aspect-[4/5] overflow-hidden">
                    <img src={p.src} alt={p.t} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <figcaption className="p-4">
                    <p className="font-serif text-lg font-semibold leading-tight">{p.t}</p>
                    <p className="mt-1 flex gap-3 text-sm text-muted-foreground"><span>{p.m}</span><span>{p.d}</span></p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Koken */}
        <section className="bg-ink-deep text-on-ink">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:items-center">
            <Reveal>
              <h2 className="font-serif text-4xl font-semibold tracking-tight">{t("Geen reclame. Geen levensverhaal. Alleen het recept.")}</h2>
              <p className="mt-4 text-lg leading-relaxed text-on-ink/70">
                {t("Ingrediënten en stappen staan meteen bovenaan. Grote letters, stappen die je afvinkt en timers met één tik. Zet je telefoon tegen de broodtrommel en ga.")}
              </p>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8">
              {[
                { icon: Users, t: t("Porties"), d: t("Van 4 naar 6 personen, alles rekent mee") },
                { icon: Timer, t: t("Timers"), d: t("Tik op '10 minuten' in een stap") },
                { icon: Sun, t: t("Scherm blijft aan"), d: t("Ook met deeg aan je handen") },
                { icon: CalendarDays, t: t("Weekmenu"), d: t("Plan je week, of laat lege dagen vullen") },
                { icon: ShoppingBasket, t: t("Boodschappen"), d: t("Alles op één lijst, gesorteerd per schap") },
                { icon: Refrigerator, t: t("Wat kan ik maken?"), d: t("Typ wat je in huis hebt, zie wat past") },
              ].map((x) => (
                <Reveal key={x.t} className="border-t border-on-ink/20 pt-4">
                  <x.icon className="h-5 w-5 text-butter" aria-hidden="true" />
                  <p className="mt-3 font-semibold">{x.t}</p>
                  <p className="mt-1 text-sm text-on-ink/60">{x.d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="relative overflow-hidden rounded-[32px] bg-panel px-8 py-14 text-center text-on-panel sm:px-16">
            <h2 className="relative font-serif text-4xl font-semibold tracking-tight">{t("Zet je eerste recept erin.")}</h2>
            <p className="relative mx-auto mt-3 max-w-md text-lg text-on-panel/80">{t("Plak een link en je bent binnen een minuut klaar. Gratis, zonder reclame.")}</p>
            <Link
              href={user ? "/recepten" : "/registreren"}
              className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-card px-7 py-3.5 font-semibold text-primary shadow-lg transition hover:shadow-xl"
            >
              {user ? t("Naar mijn recepten") : t("Account maken")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
