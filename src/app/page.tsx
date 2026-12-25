import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Minus, Plus, Refrigerator, Timer, Users, Video } from "lucide-react";
import { AppKnop } from "@/components/AppKnop";
import { Bietje } from "@/components/bietje/Bietje";
import { Duo } from "@/components/bietje/Duo";
import { MeldAan } from "@/components/MeldAan";
import { OpenSchil } from "@/components/OpenSchil";
import { RecipeImage } from "@/components/RecipeImage";
import { Telefoon } from "@/components/Telefoon";
import { LedenSchil } from "@/components/LedenSchil";
import { Thuis } from "@/components/Thuis";
import { meldenOpen } from "@/lib/app-melding-data";
import { getT, paginaInfo } from "@/lib/i18n-server";
import { getOntdek, ONTDEK } from "@/lib/ontdek";
import { getUserOrNull } from "@/lib/recipes";
import { APP_LINK } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return paginaInfo({
    titel: t("Bietje: de app die je week plant, met prijzen van je supermarkt"),
    tekst: t("Kies je winkel en je budget. Bietje maakt je weekmenu, je boodschappenlijst en helpt je met koken."),
    pad: "/",
  });
}

export default async function WelcomePage() {
  const [user, t, open] = await Promise.all([getUserOrNull(), getT(), meldenOpen()]);
  // Ingelogd? Dan geen uitleg over de app, maar je eigen startpagina.
  if (user) return <LedenSchil user={user}><Thuis user={user} /></LedenSchil>;
  const formulier = open && !APP_LINK;
  const foto = (slug: string) => getOntdek(slug)?.photo?.src ?? "";

  const stappen = [
    { scherm: "budget", titel: t("Kies je winkel en budget"), tekst: t("Dirk, Lidl, Jumbo of Albert Heijn. Bietje vraagt ook wat je lust en waar je niet tegen kunt."), alt: t("Scherm uit de app: kies je budget, hier 50 euro") },
    { scherm: "week", titel: t("Krijg je hele week"), tekst: t("Met de prijs erbij. Geen zin in een gerecht? Wissel het met één tik."), alt: t("Scherm uit de app: je week met de prijs en het gerecht van vandaag") },
    { scherm: "lijst", titel: t("Doe boodschappen"), tekst: t("Je lijst staat klaar. Kijk met één tik welke winkel het goedkoopst is."), alt: t("Scherm uit de app: de boodschappenlijst met vier winkels naast elkaar") },
    { scherm: "stap", titel: t("Ga koken"), tekst: t("Stap voor stap, met grote letters en een timer die op tijd afgaat."), alt: t("Scherm uit de app: een kookstap met een knop voor de timer") },
  ] as const;

  const meer = [
    { icon: Refrigerator, titel: t("Een koelkast die meerekent"), tekst: t("Wat je al in huis hebt, komt niet op je lijst. Bietje zoekt ook recepten bij je restjes.") },
    { icon: Video, titel: t("Recepten van TikTok en Instagram"), tekst: t("Deel een video met Bietje en het recept wordt voor je uitgeschreven, in het Nederlands.") },
    { icon: Timer, titel: t("Timers die doorlopen"), tekst: t("Ook met je scherm uit. En Bietje zegt op tijd dat de oven aan moet.") },
    { icon: Users, titel: t("Samen met je vrienden"), tekst: t("Deel je eigen gerechten en kijk wat zij koken. Jij kiest wat ze zien.") },
  ];

  const plus: [string, string | boolean, string | boolean][] = [
    [t("Koken met timers"), true, true],
    [t("Boodschappenlijst"), true, true],
    [t("Winkels en producten vergelijken"), t("3 keer per maand"), t("Altijd")],
    [t("Nieuwe week maken"), t("2 per maand"), t("Altijd")],
    [t("Recepten van social media"), t("5, daarna 1 per week"), t("Altijd")],
    [t("Zien wat je bespaart"), false, true],
    [t("Voedingswaarde"), false, true],
  ];
  const vak = (x: string | boolean, op: "gewoon" | "plus") =>
    x === true ? <Check className={`mx-auto h-6 w-6 ${op === "plus" ? "text-tag" : ""}`} strokeWidth={3} role="img" aria-label={t("ja")} /> : x === false ? <Minus className="mx-auto h-5 w-5 opacity-60" role="img" aria-label={t("nee")} /> : <span className={op === "plus" ? "font-bold text-tag" : ""}>{x}</span>;

  const wegen = [
    { href: "/recepten/ontdek?prijs=laag", titel: t("Tot € 2 per persoon"), foto: foto("aglio-olio") },
    { href: "/recepten/ontdek?tijd=30", titel: t("Klaar in een half uur"), foto: foto("shakshuka") },
    { href: "/recepten/ontdek?dieet=vega", titel: t("Zonder vlees of vis"), foto: foto("ratatouille") },
    { href: "/recepten/ontdek?soort=bakken", titel: t("Zelf bakken"), foto: "/images/bananenbrood.jpg" },
  ];

  const vragen = [
    { q: t("Wanneer kan ik de app downloaden?"), a: APP_LINK ? t("Nu. Je vindt hem in Google Play.") : t("Binnenkort. De app is bijna klaar en komt dan in Google Play. Een datum hebben we nog niet.") },
    { q: t("Werkt de app op een iPhone?"), a: t("Nee, de app is er alleen voor Android. Op een iPhone kun je wel deze website gebruiken.") },
    { q: t("Kloppen de prijzen?"), a: t("Ze komen uit een open prijslijst van de winkels en zijn een schatting. In de winkel kan het anders zijn.") },
    { q: t("Heb ik een account nodig?"), a: t("Nee, de app werkt ook zonder. Met een account zie je je eigen recepten in de app en op deze site.") },
    { q: t("Wat kan ik op deze website?"), a: t("Recepten zoeken, je eigen recepten bewaren en ermee koken. Het plannen en besparen doe je het best in de app.") },
  ];

  return (
    <OpenSchil>
      <main>
        <section className="overflow-hidden bg-ink-deep text-on-ink">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-10 px-5 md:grid-cols-[1.05fr_1fr] md:items-center">
            <div className="pt-8 md:py-20">
              <h1 className="font-serif text-[2.5rem] leading-[1.06] lg:text-6xl">{t("Elke week lekker eten, binnen je budget")}</h1>
              <p className="mt-3 max-w-lg text-lg leading-relaxed md:mt-4 md:text-xl">{t("Bietje is de app die je weekmenu maakt met de prijzen van jouw supermarkt. Je boodschappenlijst staat meteen klaar.")}</p>
              <div className="mt-5 flex flex-col items-stretch gap-x-3 gap-y-1 sm:flex-row md:mt-7 md:flex-col md:items-start xl:flex-row">
                <AppKnop />
                <Link href="/recepten/ontdek" className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 text-lg font-bold underline underline-offset-4 transition hover:bg-on-ink/10 sm:min-h-14">{t("Bekijk de recepten")}</Link>
              </div>
            </div>
            <div className="mt-3 flex h-[21rem] items-start justify-center md:mt-0 md:h-auto md:items-end md:self-end md:pt-14">
              <Telefoon scherm="week" eerst alt={t("Scherm uit de app: je week met de prijs en het gerecht van vandaag")} className="w-[200px] shrink-0 rotate-3 md:-mb-24 md:w-[220px] lg:w-[300px]" />
              <Duo wit boven houding="zwaai" label={t("Tik op Bietje")} breedte="w-36 md:w-40 lg:w-60" zinnen={[t("Hoi! Ik ben Bietje. Zal ik je helpen met koken?"), t("Hihi, dat kietelt!"), t("Ik ben een rode biet, geen radijs.")]} className="relative z-10 -ml-9 mt-12 w-40 shrink-0 md:-ml-14 md:mt-0 md:w-44 md:pb-6 lg:-ml-12 lg:w-auto lg:shrink" />
            </div>
          </div>
        </section>

        <section aria-labelledby="werkt" className="mx-auto max-w-6xl pt-16 md:px-5 md:pt-24">
          <h2 id="werkt" className="px-5 font-serif text-4xl md:px-0">{t("Zo werkt het")}</h2>
          <ol tabIndex={0} aria-label={t("Zo werkt het")} className="mt-7 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-6 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {stappen.map((s, i) => (
              <li key={s.scherm} className="w-[250px] shrink-0 snap-start lg:w-auto">
                <Telefoon scherm={s.scherm} alt={s.alt} />
                <h3 className="mt-5 font-serif text-2xl leading-tight">{i + 1}. {s.titel}</h3>
                <p className="mt-1.5 text-lg text-muted-foreground">{s.tekst}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex px-5 md:mt-8 md:px-0"><AppKnop className="w-full sm:w-auto" /></div>
        </section>

        <section aria-labelledby="meer" className="mt-14 bg-muted md:mt-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1fr_1.5fr] md:items-center md:gap-16 md:py-20">
            <Telefoon scherm="koelkast" alt={t("Scherm uit de app: een open koelkast met wat je in huis hebt")} className="mx-auto w-[250px] -rotate-2 md:w-[290px]" />
            <div>
              <h2 id="meer" className="font-serif text-4xl">{t("En dit kan Bietje ook")}</h2>
              <ul className="mt-7 grid gap-7 sm:grid-cols-2">
                {meer.map((x) => (
                  <li key={x.titel}>
                    <x.icon className="h-8 w-8 text-primary" aria-hidden="true" />
                    <h3 className="mt-2.5 text-xl font-bold leading-snug">{x.titel}</h3>
                    <p className="mt-1 text-lg text-muted-foreground">{x.tekst}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="prijs" className="mx-auto grid max-w-6xl gap-8 px-5 pt-16 md:grid-cols-[1fr_1.5fr] md:gap-16 md:pt-24">
          <div>
            <h2 id="prijs" className="font-serif text-4xl">{t("Gratis te gebruiken")}</h2>
            <p className="mt-3 text-lg text-muted-foreground">{t("Zonder reclame. Je maakt gratis twee nieuwe weken per maand. Wil je meer, dan is er straks Plus: € 24,99 per jaar of € 3,99 per maand.")}</p>
            <AppKnop className="mt-6 w-full sm:w-auto" />
          </div>
          <div className="overflow-hidden rounded-3xl bg-ink-deep px-4 py-3 text-on-ink sm:px-7 sm:py-5">
            <table className="w-full text-[17px]">
              <thead>
                <tr>
                  <td />
                  <th scope="col" className="w-24 py-2 text-center font-bold sm:w-32">{t("Gratis")}</th>
                  <th scope="col" className="w-20 py-2 text-center font-bold text-tag sm:w-32">Plus</th>
                </tr>
              </thead>
              <tbody>
                {plus.map(([naam, gratis, met]) => (
                  <tr key={naam} className="border-t border-on-ink/20">
                    <th scope="row" className="py-3 pr-2 text-left font-normal">{naam}</th>
                    <td className="py-3 text-center text-[15px]">{vak(gratis, "gewoon")}</td>
                    <td className="py-3 text-center text-[15px]">{vak(met, "plus")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="recepten" className="mx-auto max-w-6xl px-5 pt-16 md:pt-24">
          <h2 id="recepten" className="font-serif text-4xl">{t("Kijk alvast rond in de recepten")}</h2>
          <p className="mt-2 max-w-xl text-lg text-muted-foreground">{t("Op deze site staan {n} recepten, allemaal in het Nederlands. Je kunt er ook je eigen recepten bewaren.", { n: ONTDEK.length })}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {wegen.map((w) => (
              <li key={w.href}>
                <Link href={w.href} className="relative flex aspect-[4/5] items-end overflow-hidden rounded-3xl bg-ink-deep text-on-ink">
                  <span className="absolute inset-0"><RecipeImage src={w.foto} title={w.titel} category="koken" /></span>
                  <span className="relative flex w-full items-center justify-between gap-1 bg-ink-deep/90 p-3.5 text-lg font-bold leading-tight">{w.titel} <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/recepten/ontdek" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-lg font-bold text-on-primary transition hover:bg-primary-hover">{t("Alle {n} recepten", { n: ONTDEK.length })} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link href="/registreren" className="inline-flex min-h-14 items-center justify-center rounded-xl bg-muted px-6 text-lg font-bold text-primary transition hover:brightness-95">{t("Maak gratis een account")}</Link>
          </div>
        </section>

        <section aria-labelledby="vragen" className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-[1fr_1.9fr] md:gap-14 md:py-24">
          <h2 id="vragen" className="font-serif text-4xl">{t("Veelgestelde vragen")}</h2>
          <div>
            {vragen.map((f) => (
              <details key={f.q} className="group border-b border-border [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-bold hover:text-primary">
                  {f.q}
                  <Plus className="h-6 w-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="app" className="scroll-mt-16 bg-tag text-on-tag">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-x-12 px-5 pt-10 text-center md:flex-row md:text-left">
            <div className="w-full max-w-xl md:py-12">
              <h2 className="font-serif text-4xl leading-tight md:text-5xl">{t("Wat eten we deze week?")}</h2>
              <p className="mt-3 text-xl">{t("Laat Bietje het bedenken. Jij hoeft alleen nog te koken.")}</p>
              <div className="mt-6">{formulier ? <MeldAan /> : <AppKnop className="!bg-ink-deep !text-on-ink" />}</div>
            </div>
            <div className="w-60 shrink-0 md:ml-auto"><Bietje houding="juich" /></div>
          </div>
        </section>
      </main>
    </OpenSchil>
  );
}
