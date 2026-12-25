import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { OpenSchil } from "@/components/OpenSchil";
import { Prijskaartje } from "@/components/Prijskaartje";
import { getT, paginaInfo } from "@/lib/i18n-server";
import { ONTDEK } from "@/lib/ontdek";
import { getUserOrNull } from "@/lib/recipes";

export async function generateMetadata() {
  const t = await getT();
  return paginaInfo({
    titel: t("Over Bietje"),
    tekst: t("Bietje is een app en een receptensite zonder reclame. Lees hoe we aan de prijzen komen en wat we met je gegevens doen."),
    pad: "/over",
  });
}

export default async function AboutPage() {
  const [user, t] = await Promise.all([getUserOrNull(), getT()]);
  const bon = [
    [t("{n} recepten", { n: ONTDEK.length }), "€\u00a00,00"],
    [t("Weekmenu met prijzen"), "€\u00a00,00"],
    [t("Boodschappenlijst"), "€\u00a00,00"],
    [t("Reclame"), t("geen")],
    [t("Pop-ups"), t("geen")],
    [t("Gegevens verkocht"), t("geen")],
  ];
  const vragen = [
    { q: t("Heette deze site niet Kookboek?"), a: t("Ja. De site heet nu Bietje, net als de app. Je account en je recepten zijn gewoon hetzelfde gebleven.") },
    { q: t("Is deze site gratis?"), a: t("Ja, alles op de site is gratis. Er is geen reclame en we verkopen je gegevens niet.") },
    { q: t("Heb ik een account nodig?"), a: t("Nee. Je week laten vullen en alle recepten bekijken kan zonder account. Wil je iets bewaren, dan maak je gratis een account.") },
    { q: t("Hoe komen jullie aan de prijzen?"), a: t("Uit een open prijslijst van Nederlandse supermarkten. We rekenen met hele verpakkingen, zoals je ze in de winkel koopt. Het blijft een schatting: in de winkel kan het anders zijn.") },
    { q: t("Van welke websites kan ik recepten importeren?"), a: t("Van de meeste grote receptensites, zoals Allerhande, Leukerecepten, Jumbo, BBC Good Food en veel food-blogs. Die zetten hun recept in een vaste vorm in de pagina. Lukt het niet, dan vullen we de titel en foto in en typ je de rest zelf.") },
    { q: t("Worden TikTok-video's gedownload?"), a: t("Nee. We bewaren de link en spelen de video af via TikTok zelf. Zo blijft de video van de maker. Schrijf het recept er ook bij, dan heb je het altijd.") },
    { q: t("Kan iemand anders mijn recepten zien?"), a: t("Alleen als jij dat wilt. Je recepten zijn privé, tot je er zelf een openbaar maakt of een deel-link stuurt.") },
    { q: t("Kan ik mijn gegevens meenemen of wissen?"), a: t("Ja. Op de pagina Account en privacy download je al je recepten als bestand, of verwijder je je account helemaal.") },
  ];

  return (
    <OpenSchil loggedIn={!!user}>
      <main>
        <section className="bg-panel text-on-panel">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-10 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-14 md:py-20">
            <div>
              <h1 className="font-serif text-5xl font-bold leading-[1.02] [overflow-wrap:anywhere] sm:text-6xl">{t("Koken moet rustig zijn. Je receptensite ook.")}</h1>
              <p className="mt-5 max-w-xl text-xl leading-relaxed">
                {t("Bietje is gemaakt omdat recepten online vaak verstopt zitten tussen advertenties, pop-ups en lange verhalen. Hier staat alleen wat je nodig hebt om te koken.")}
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm md:rotate-2">
              <div aria-hidden="true" className="bon-rand h-2.5 rotate-180 bg-receipt" />
              <section aria-labelledby="bon" className="bg-receipt px-6 pb-5 pt-4 text-on-receipt">
                <h2 id="bon" className="font-serif text-2xl font-bold">{t("Wat deze site je kost")}</h2>
                <dl className="mt-3 text-lg">
                  {bon.map(([wat, prijs]) => (
                    <div key={wat} className="flex flex-wrap justify-between gap-x-4 border-b border-dashed border-on-receipt/30 py-2">
                      <dt>{wat}</dt>
                      <dd className="tabular-nums">{prijs}</dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-4 pt-4">
                    <dt className="text-xl font-bold">{t("Samen")}</dt>
                    <dd><Prijskaartje rond bedrag={0} className="text-4xl" /></dd>
                  </div>
                </dl>
              </section>
              <div aria-hidden="true" className="bon-rand h-2.5 bg-receipt" />
            </div>
          </div>
        </section>

        <section aria-labelledby="afspraken" className="mx-auto max-w-6xl px-5 pt-14 md:pt-20">
          <h2 id="afspraken" className="font-serif text-4xl font-semibold">{t("Wat je van ons mag verwachten")}</h2>
          <ul className="mt-6 grid gap-7 md:grid-cols-3 md:gap-8">
            {[
              { titel: t("Je recepten zijn van jou"), tekst: t("Niemand anders ziet ze, tot jij er zelf een deelt. Je gegevens staan in Europa.") },
              { titel: t("Eerlijke prijzen"), tekst: t("We zeggen erbij dat het een schatting is. Weten we een prijs niet, dan verzinnen we niks.") },
              { titel: t("De maker krijgt de eer"), tekst: t("Bij een recept van een andere site zie je de bron. Bij onze eigen recepten staat wie de foto maakte.") },
            ].map((x) => (
              <li key={x.titel} className="border-t-2 border-foreground pt-4">
                <h3 className="font-serif text-2xl font-bold">{x.titel}</h3>
                <p className="mt-1.5 text-lg text-muted-foreground">{x.tekst}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="vragen" className="mx-auto grid max-w-6xl gap-6 px-5 py-16 md:grid-cols-[1fr_1.9fr] md:gap-14 md:py-24">
          <h2 id="vragen" className="font-serif text-4xl font-semibold">{t("Veelgestelde vragen")}</h2>
          <div className="border-t-2 border-foreground">
            {vragen.map((f) => (
              <details key={f.q} className="group border-b border-border [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-semibold hover:text-primary">
                  {f.q}
                  <Plus className="h-6 w-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/weekmenu/vullen" className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-tag px-7 text-lg font-bold text-on-tag transition hover:brightness-95">{t("Vul mijn week")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              <Link href={user ? "/recepten" : "/registreren"} className="inline-flex min-h-14 items-center rounded-xl border border-muted-foreground/60 px-6 text-lg font-semibold transition hover:bg-muted">{user ? t("Naar mijn recepten") : t("Maak gratis een account")}</Link>
            </div>
          </div>
        </section>
      </main>
    </OpenSchil>
  );
}
