import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChefHat, ChevronRight, Link2, Sun, TextCursorInput, Timer, Video } from "lucide-react";
import { OpenSchil } from "@/components/OpenSchil";
import { Prijskaartje } from "@/components/Prijskaartje";
import { RecipeImage } from "@/components/RecipeImage";
import { Tafel } from "@/components/Tafel";
import { ONTDEK_GERECHTEN } from "@/lib/budget";
import { euro } from "@/lib/budget/reken";
import { vanafPrijzen, voorbeeldWeek } from "@/lib/budget/voorbeeld";
import { getLocale, getT, paginaInfo } from "@/lib/i18n-server";
import { getOntdek, ONTDEK } from "@/lib/ontdek";
import { getUserOrNull } from "@/lib/recipes";
import { TAFEL_FOTOS } from "@/lib/tafel";
import { dayName, weekDays, mondayOf, todayNL } from "@/lib/week";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return paginaInfo({
    titel: t("Kookboek: weekmenu met prijzen van je supermarkt"),
    tekst: t("Kies je supermarkt. Wij vullen je week met gerechten die bij je budget passen, met de prijs erbij."),
    pad: "/",
  });
}

export default async function WelcomePage() {
  const [user, t, locale] = await Promise.all([getUserOrNull(), getT(), getLocale()]);
  const winkels = vanafPrijzen();
  const week = voorbeeldWeek();
  const dagen = weekDays(mondayOf(todayNL()));
  const foto = (slug: string) => getOntdek(slug)?.photo?.src ?? "";
  const snel = ONTDEK_GERECHTEN.filter((g) => g.minuten && g.minuten <= 30).length;

  const wegen = [
    { href: "/recepten/ontdek?prijs=laag", titel: t("Tot € 2 per persoon"), foto: foto("aglio-olio") },
    { href: "/recepten/ontdek?tijd=30", titel: t("Klaar in een half uur"), foto: foto("shakshuka") },
    { href: "/recepten/ontdek?dieet=vega", titel: t("Zonder vlees of vis"), foto: foto("ratatouille") },
    { href: "/recepten/ontdek?soort=bakken", titel: t("Zelf bakken"), foto: "/images/bananenbrood.jpg" },
  ];

  return (
    <OpenSchil loggedIn={!!user}>
      <main>
        <section className="overflow-hidden bg-panel text-on-panel">
          <div className="mx-auto grid max-w-6xl gap-x-12 px-5 pt-10 md:grid-cols-[1.15fr_1fr] md:items-center md:pb-16 md:pt-16">
            <div>
              <h1 className="font-serif text-[3.1rem] font-bold leading-[0.96] sm:text-7xl">{t("Wat eten we deze week?")}</h1>
              <p className="mt-5 max-w-lg text-xl leading-relaxed">{t("Kies je supermarkt. Wij vullen je week met gerechten die bij je budget passen, met de prijs erbij.")}</p>
              <ul className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(max(8.25rem,calc(50%-0.75rem)),1fr))] gap-2.5 sm:gap-3">
                {winkels.map((w) => (
                  <li key={w.id}>
                    <Link href={`/weekmenu/vullen?winkel=${w.id}`} className="flex h-full min-h-[104px] flex-col justify-between gap-3 rounded-2xl bg-receipt p-4 text-on-receipt transition hover:brightness-95">
                      <span className="flex items-center justify-between gap-1 text-lg font-bold leading-tight">{w.naam} <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" /></span>
                      <span className="flex items-center gap-2 text-[15px]">{t("vanaf")} <Prijskaartje bedrag={w.prijs} rond className="text-2xl" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[15px]">{t("Per week, voor 2 personen en 7 avonden. De prijzen zijn een schatting.")}</p>
              <p className="mt-1 text-[15px] font-semibold">{t("Gratis, zonder account en zonder reclame.")}</p>
            </div>
            <div className="-mb-32 mt-8 md:mb-0 md:mt-0">
              <Tafel personen={6} fotos={TAFEL_FOTOS} dekken className="max-w-[340px] md:max-w-[440px]" />
            </div>
          </div>
        </section>

        {week.maaltijden.length > 0 && (
          <section aria-labelledby="week" className="relative bg-background pt-12 md:pt-16">
            <div className="mx-auto max-w-6xl px-5">
              <h2 id="week" className="font-serif text-4xl font-semibold">{t("Zo kan je week eruitzien")}</h2>
              <p className="mt-2 max-w-xl text-lg text-muted-foreground">{t("Zeven avonden bij {winkel} voor {n} personen: samen ongeveer € {prijs}.", { winkel: week.winkel, n: week.personen, prijs: euro(week.totaal) })}</p>
            </div>
            <ul aria-labelledby="week" className="mx-auto mt-6 flex max-w-6xl snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 lg:grid lg:grid-cols-7">
              {week.maaltijden.map((m, i) => (
                <li key={m.gerecht.id} className="w-[200px] shrink-0 snap-start lg:w-auto">
                  <Link href={`/recepten/ontdek/${m.gerecht.id.slice(7)}`} className="group block">
                    <span className="mb-1.5 block font-semibold capitalize">{dayName(dagen[i], "long", locale)}</span>
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-muted">
                      <RecipeImage src={m.gerecht.foto} title={m.gerecht.titel} category="koken" />
                      <span className="absolute bottom-3 left-3 -rotate-3"><Prijskaartje bedrag={m.prijs} className="text-3xl shadow-md lg:text-[1.7rem]" /></span>
                    </span>
                    <span className="mt-2 block text-lg font-semibold leading-snug underline-offset-4 [overflow-wrap:anywhere] lg:text-base group-hover:underline">{m.gerecht.titel}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-5 max-w-6xl px-5">
              <Link href="/weekmenu/vullen" className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-tag px-7 text-lg font-bold text-on-tag transition hover:brightness-95 sm:w-auto">{t("Vul mijn week")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            </div>
          </section>
        )}

        <section aria-labelledby="recepten" className="mx-auto max-w-6xl px-5 pt-16 md:pt-24">
          <h2 id="recepten" className="font-serif text-4xl font-semibold">{t("Of zoek één lekker recept")}</h2>
          <p className="mt-2 max-w-xl text-lg text-muted-foreground">{t("Allemaal in het Nederlands. {n} avondgerechten staan binnen een half uur op tafel.", { n: snel })}</p>
          <ul className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(max(8.25rem,calc(50%-0.75rem)),1fr))] gap-3 md:grid-cols-4 md:gap-4">
            {wegen.map((w) => (
              <li key={w.href}>
                <Link href={w.href} className="relative flex aspect-[4/5] items-end overflow-hidden rounded-3xl bg-ink-deep text-on-ink">
                  <span className="absolute inset-0"><RecipeImage src={w.foto} title={w.titel} category="koken" /></span>
                  <span className="relative flex w-full items-center justify-between gap-2 bg-ink-deep/85 p-4 font-serif text-xl font-bold leading-tight">{w.titel} <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <form action="/zoeken" role="search" className="flex min-w-0 flex-1 gap-2 md:max-w-xl">
              <input type="search" name="q" aria-label={t("Zoek een gerecht of ingrediënt")} placeholder={t("Bijvoorbeeld kip of courgette")} className="min-h-14 min-w-0 flex-1 rounded-xl border border-muted-foreground/60 bg-card px-4 text-lg outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" />
              <button className="min-h-14 rounded-xl bg-primary px-6 text-lg font-semibold text-on-primary transition hover:bg-primary-hover">{t("Zoek")}</button>
            </form>
            <Link href="/recepten/ontdek" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-muted-foreground/60 px-6 text-lg font-semibold transition hover:bg-muted">{t("Alle {n} recepten", { n: ONTDEK.length })} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
          </div>
        </section>

        <section aria-labelledby="koken" className="mx-auto max-w-6xl px-5 pt-16 md:pt-24">
          <h2 id="koken" className="max-w-2xl font-serif text-4xl font-semibold">{t("Koken zonder gedoe")}</h2>
          <ul className="mt-6 grid gap-7 md:grid-cols-3 md:gap-8">
            {[
              { icon: TextCursorInput, titel: t("Grote letters"), tekst: t("Eén stap tegelijk, goed te lezen vanaf het aanrecht.") },
              { icon: Timer, titel: t("Timers in de stap"), tekst: t("Tik op ‘10 minuten’ en de tijd loopt.") },
              { icon: Sun, titel: t("Je scherm blijft aan"), tekst: t("Ook als je deeg aan je handen hebt.") },
            ].map((x) => (
              <li key={x.titel} className="border-t-2 border-foreground pt-4">
                <h3 className="flex items-center gap-2.5 font-serif text-2xl font-bold"><x.icon className="h-6 w-6 text-primary" aria-hidden="true" /> {x.titel}</h3>
                <p className="mt-1.5 text-lg text-muted-foreground">{x.tekst}</p>
              </li>
            ))}
          </ul>
          <Link href="/voorbeeld" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl border border-muted-foreground/60 px-5 font-semibold transition hover:bg-muted">{t("Probeer een voorbeeld")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <div className="grid gap-8 rounded-3xl bg-panel p-6 text-on-panel sm:p-10 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="font-serif text-4xl font-semibold">{t("Bewaar je eigen recepten")}</h2>
              <p className="mt-3 max-w-md text-lg leading-relaxed">{t("Met een gratis account maak je je eigen kookboek. Je weekmenu en boodschappenlijst blijven dan ook bewaard.")}</p>
              <Link href={user ? "/recepten" : "/registreren"} className="mt-6 inline-flex min-h-14 items-center gap-2 rounded-xl bg-receipt px-6 text-lg font-bold text-on-receipt transition hover:brightness-95">
                {user ? t("Naar mijn recepten") : t("Maak gratis een account")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <ul className="grid gap-5">
              {[
                { icon: Link2, titel: t("Plak een link"), tekst: t("Van een receptensite. Wij vullen alles voor je in.") },
                { icon: Video, titel: t("Bewaar een video"), tekst: t("Van TikTok, Instagram of YouTube.") },
                { icon: ChefHat, titel: t("Zelf schrijven"), tekst: t("Zoals het recept van je oma.") },
              ].map((x) => (
                <li key={x.titel} className="flex items-start gap-4">
                  <x.icon className="mt-0.5 h-7 w-7 shrink-0 text-tag" strokeWidth={1.75} aria-hidden="true" />
                  <span><span className="block text-lg font-bold">{x.titel}</span> <span className="block">{x.tekst}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </OpenSchil>
  );
}
