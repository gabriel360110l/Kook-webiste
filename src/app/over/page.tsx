import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { AppKnop } from "@/components/AppKnop";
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
    [t("De app"), "€\u00a00,00"],
    [t("2 weekmenu’s per maand"), "€\u00a00,00"],
    [t("{n} recepten", { n: ONTDEK.length }), "€\u00a00,00"],
    [t("Reclame"), t("geen")],
    [t("Tracking"), t("geen")],
    [t("Gegevens verkocht"), t("geen")],
  ];
  const vragen = [
    { q: t("Heette deze site niet Kookboek?"), a: t("Ja. De site heet nu Bietje, net als de app. Je account en je recepten zijn gewoon hetzelfde gebleven.") },
    { q: t("Is Bietje gratis?"), a: t("Ja. In de app maak je gratis twee nieuwe weken per maand, vergelijk je drie keer per maand de winkels en haal je vijf recepten van social media op, daarna één per week. Wil je meer, dan is er straks Plus. De site is helemaal gratis. Er is geen reclame en we verkopen je gegevens niet.") },
    { q: t("Heb ik een account nodig?"), a: t("Nee, de app werkt ook zonder, en alle recepten op de site kun je zo bekijken. Wil je op de site recepten bewaren, dan maak je gratis een account.") },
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
              <h1 className="font-serif text-5xl font-bold leading-[1.02] [overflow-wrap:anywhere] sm:text-6xl">{t("Bietje denkt na, jij kookt")}</h1>
              <p className="mt-5 max-w-xl text-xl leading-relaxed">
                {t("Bietje is een app voor iedereen die niet elke dag wil bedenken wat er op tafel komt. Je kiest je winkel en je budget, en je week staat klaar. Zonder advertenties en lange verhalen.")}
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm md:rotate-2">
              <div aria-hidden="true" className="bon-rand h-2.5 rotate-180 bg-receipt" />
              <section aria-labelledby="bon" className="bg-receipt px-6 pb-5 pt-4 text-on-receipt">
                <h2 id="bon" className="font-serif text-2xl font-bold">{t("Wat Bietje je kost")}</h2>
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
                <p className="mt-3">{t("Plus is extra en hoeft niet: € 3,99 per maand of € 24,99 per jaar.")}</p>
              </section>
              <div aria-hidden="true" className="bon-rand h-2.5 bg-receipt" />
            </div>
          </div>
        </section>

        <section aria-labelledby="verschil" className="mx-auto max-w-6xl px-5 pt-14 md:pt-20">
          <h2 id="verschil" className="font-serif text-4xl">{t("De app en deze site")}</h2>
          <div className="mt-6 grid gap-7 md:grid-cols-2 md:gap-14">
            {[
              { titel: t("Dit doe je in de app"), punten: [t("Je week laten maken, binnen je budget"), t("Boodschappen doen en winkels vergelijken"), t("Bijhouden wat er in je koelkast ligt"), t("Koken met timers en delen met vrienden")] },
              { titel: t("Dit doe je op deze site"), punten: [t("Recepten zoeken en bekijken"), t("Je eigen recepten bewaren en aanpassen"), t("Koken vanaf je computer of tablet")] },
            ].map((x) => (
              <div key={x.titel} className="border-t-2 border-foreground pt-4">
                <h3 className="font-serif text-2xl">{x.titel}</h3>
                <ul className="mt-3 grid gap-2.5 text-lg">
                  {x.punten.map((p) => (
                    <li key={p} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" /> {p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AppKnop />
            <Link href="/recepten/ontdek" className="inline-flex min-h-14 items-center justify-center rounded-xl bg-muted px-6 text-lg font-bold text-primary transition hover:brightness-95">{t("Bekijk de recepten")}</Link>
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
          </div>
        </section>
      </main>
    </OpenSchil>
  );
}
