import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { getT } from "@/lib/i18n-server";
import { getUserOrNull } from "@/lib/recipes";

export async function generateMetadata() {
  return { title: (await getT())("Over Kookboek") };
}

const faq = [
  { q: "Is Kookboek gratis?", a: "Ja. Er is geen reclame en we verkopen je gegevens niet." },
  { q: "Van welke websites kan ik recepten importeren?", a: "Van de meeste grote receptensites, zoals Allerhande, Leukerecepten, Jumbo, BBC Good Food en veel food-blogs. Die zetten hun recept in een vaste vorm in de pagina. Lukt het niet, dan vullen we de titel en foto in en typ je de rest zelf." },
  { q: "Worden TikTok-video's gedownload?", a: "Nee. We bewaren de link en spelen de video af via TikTok zelf. Zo blijft de video van de maker. Schrijf het recept er ook bij, dan heb je het altijd." },
  { q: "Kan iemand anders mijn recepten zien?", a: "Nee, je recepten zijn privé. Alleen jij kunt ze zien." },
  { q: "Kan ik mijn gegevens meenemen of wissen?", a: "Ja. Op de pagina Account en privacy download je al je recepten als bestand, of verwijder je je account helemaal." },
];

export default async function AboutPage() {
  const [user, t] = await Promise.all([getUserOrNull(), getT()]);
  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <main>
        <section className="mx-auto max-w-3xl px-5 pb-16 pt-16 text-center">
          <Reveal>
            <h1 className="font-serif text-5xl font-semibold leading-tight tracking-tight">{t("Koken moet rustig zijn. Je receptensite ook.")}</h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t("Kookboek is gemaakt omdat recepten online vaak verstopt zitten tussen advertenties, pop-ups en lange verhalen. Hier staat alleen wat je nodig hebt om te koken.")}
            </p>
          </Reveal>
        </section>
        <section className="mx-auto grid max-w-5xl gap-5 px-5 md:grid-cols-3">
          {[
            { icon: Leaf, title: t("Rustig"), text: t("Geen reclame, geen pop-ups. Grote letters en veel ruimte.") },
            { icon: ShieldCheck, title: t("Privé"), text: t("Je recepten zijn alleen van jou. Je gegevens staan in Europa.") },
            { icon: HeartHandshake, title: t("Eerlijk"), text: t("We tonen altijd de bron, zodat makers de eer krijgen.") },
          ].map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08} className="rounded-3xl border border-border bg-card p-7">
              <v.icon className="h-7 w-7 text-primary" />
              <h2 className="mt-4 text-xl font-semibold">{v.title}</h2>
              <p className="mt-2 text-muted-foreground">{v.text}</p>
            </Reveal>
          ))}
        </section>
        <section className="mx-auto max-w-3xl px-5 py-24">
          <Reveal>
            <h2 className="font-serif text-4xl font-semibold tracking-tight">{t("Veelgestelde vragen")}</h2>
          </Reveal>
          <div className="mt-8 divide-y divide-border rounded-3xl border border-border bg-card">
            {faq.map((f) => (
              <details key={f.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {t(f.q)}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-primary transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{t(f.a)}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href={user ? "/recepten" : "/registreren"} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary shadow-lg shadow-primary/25 transition hover:bg-primary-hover">
              {user ? t("Naar mijn recepten") : t("Begin gratis")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
