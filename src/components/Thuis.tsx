import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, CalendarDays, Check, ChevronRight, Refrigerator, Search, ShoppingBasket } from "lucide-react";
import { ONTDEK_PRIJS } from "@/lib/budget/prijs";
import { formatMinutes, totalMinutes } from "@/lib/format";
import { groet } from "@/lib/groet";
import type { T } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/i18n-server";
import { meldenOpen } from "@/lib/app-melding-data";
import { ONTDEK } from "@/lib/ontdek";
import { APP_LINK } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { todayNL } from "@/lib/week";
import { AddRecipeButton } from "./AddRecipeButton";
import { AppKnop } from "./AppKnop";
import { Duo } from "./bietje/Duo";
import { MeldAan } from "./MeldAan";
import { Prijskaartje } from "./Prijskaartje";
import { RecipeImage } from "./RecipeImage";

type Kaart = { id: string; title: string; image_url: string; category: "koken" | "bakken"; prep_minutes: number | null; cook_minutes: number | null };
const VELDEN = "id, title, image_url, category, prep_minutes, cook_minutes";

async function gegevens(vandaag: string) {
  const supabase = await createClient();
  const [laatste, vanavond] = await Promise.all([
    supabase.from("recipes").select(VELDEN, { count: "exact" }).order("created_at", { ascending: false }).limit(4),
    supabase.from("meal_plan").select(`recipes(${VELDEN})`).eq("day", vandaag).order("created_at").limit(1),
  ]);
  return {
    fout: !!laatste.error,
    recepten: (laatste.data ?? []) as Kaart[],
    aantal: laatste.count ?? 0,
    gepland: ((vanavond.data?.[0]?.recipes ?? null) as unknown as Kaart | null),
  };
}

/** Elke dag een ander gerecht uit Ontdek, voor als er niets op je weekmenu staat. */
function vanDeDag(vandaag: string) {
  const koken = ONTDEK.filter((r) => r.category === "koken" && r.photo);
  return koken[(Math.floor(Date.parse(vandaag) / 86_400_000) * 7) % koken.length];
}

/** De startpagina als je bent ingelogd: koken in plaats van uitleg over de app. */
export async function Thuis({ user }: { user: User }) {
  const vandaag = todayNL();
  const [t, locale, open, { fout, recepten, aantal, gepland }] = await Promise.all([getT(), getLocale(), meldenOpen(), gegevens(vandaag)]);
  const naam = String(user.user_metadata?.display_name ?? "").trim().split(" ")[0];
  const tip = vanDeDag(vandaag);
  const eten = gepland
    ? { href: `/recepten/${gepland.id}`, titel: gepland.title, foto: gepland.image_url, soort: gepland.category, tijd: totalMinutes(gepland.prep_minutes, gepland.cook_minutes), prijs: null }
    : { href: `/recepten/ontdek/${tip.slug}`, titel: tip.title, foto: tip.photo?.src ?? "", soort: tip.category, tijd: totalMinutes(tip.prep_minutes, tip.cook_minutes), prijs: ONTDEK_PRIJS.get(tip.slug) ?? null };

  const snel = [
    { href: "/weekmenu", icon: CalendarDays, titel: t("Weekmenu") },
    { href: "/boodschappen", icon: ShoppingBasket, titel: t("Boodschappen") },
    { href: "/recepten/in-huis", icon: Refrigerator, titel: t("Wat kan ik maken?") },
  ];

  return (
    <main>
      <section className="bg-panel text-on-panel">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-14 gap-y-6 px-5 pb-8 pt-7 md:grid-cols-[1fr_1.15fr] md:items-center md:py-14">
          <div>
            <h1 className="font-serif text-4xl leading-tight [overflow-wrap:anywhere] lg:text-5xl">{t(groet())}{naam ? `, ${naam}` : ""}</h1>
            <Duo
              wit
              houding="zwaai"
              label={t("Tik op Bietje")}
              breedte="w-24 md:w-36"
              className="mt-4 max-w-md md:mt-7"
              zinnen={[t("Wat gaan we koken? In de app plan ik je hele week."), t("In de app onthoud ik wat er in je koelkast ligt."), t("Hihi, dat kietelt!")]}
            />
          </div>
          <Link href={eten.href} className="group relative block aspect-[4/3] overflow-hidden rounded-3xl bg-ink-deep text-on-ink md:aspect-[16/10]">
            <RecipeImage src={eten.foto} title={eten.titel} category={eten.soort} />
            {eten.prijs !== null && <span className="absolute right-4 top-4"><Prijskaartje bedrag={eten.prijs} className="text-4xl" /><span className="sr-only"> {t("per persoon")}</span></span>}
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-ink-deep/90 px-5 py-4">
              <span className="min-w-0">
                <span className="block font-semibold">{gepland ? t("Vandaag op je menu") : t("Zin in dit vandaag?")}</span>
                <span className="block font-serif text-2xl leading-tight [overflow-wrap:anywhere]">{eten.titel}</span>
                {eten.tijd ? <span className="block">{formatMinutes(eten.tijd, locale)}</span> : null}
              </span>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-tag text-on-tag transition group-hover:brightness-95"><ArrowRight className="h-6 w-6" aria-hidden="true" /></span>
            </span>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5">
        <form action="/zoeken" role="search" className="mt-7 flex gap-2 md:mt-10 md:max-w-2xl">
          <label htmlFor="thuis-zoek" className="sr-only">{t("Zoek een gerecht of ingrediënt")}</label>
          <input id="thuis-zoek" name="q" type="search" placeholder={t("Bijvoorbeeld kip of courgette")} className="min-h-14 min-w-0 flex-1 rounded-xl border border-muted-foreground/60 bg-card px-4 text-lg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15" />
          <button aria-label={t("Zoeken")} className="grid min-h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary text-on-primary transition hover:bg-primary-hover"><Search className="h-6 w-6" aria-hidden="true" /></button>
        </form>

        <section aria-labelledby="eigen" className="mt-10 md:mt-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="eigen" className="font-serif text-3xl md:text-4xl">{t("Mijn recepten")}</h2>
            <AddRecipeButton />
          </div>
          {fout ? (
            <p className="mt-5 rounded-2xl bg-destructive/10 p-5 font-medium text-destructive">{t("Je recepten konden niet geladen worden. Ververs de pagina of probeer het later opnieuw.")}</p>
          ) : recepten.length === 0 ? (
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">{t("Je hebt nog niets bewaard. Voeg een eigen recept toe, of bewaar er een uit Ontdek.")}</p>
          ) : (
            <>
              <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-5">
                {recepten.map((r) => (
                  <li key={r.id}>
                    <Link href={`/recepten/${r.id}`} className="group block">
                      <span className="block aspect-[4/3] overflow-hidden rounded-3xl"><RecipeImage src={r.image_url} title={r.title} category={r.category} /></span>
                      <span className="mt-2 block text-lg font-semibold leading-snug transition-colors [overflow-wrap:anywhere] group-hover:text-primary">{r.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link href={recepten.length ? "/recepten" : "/recepten/ontdek"} className="mt-3 inline-flex min-h-12 items-center gap-1.5 text-lg font-bold text-primary underline underline-offset-4">
            {recepten.length === 0 ? t("Bekijk alle {n}", { n: ONTDEK.length }) : aantal > recepten.length ? t("Alle {n} recepten", { n: aantal }) : t("Naar mijn recepten")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </section>

        <nav aria-label={t("Snel naar")} className="mt-8 grid gap-x-8 border-t-2 border-foreground md:mt-12 md:grid-cols-3">
          {snel.map((x) => (
            <Link key={x.href} href={x.href} className="flex min-h-16 items-center gap-3 border-b border-border text-xl font-bold transition-colors hover:text-primary">
              <x.icon className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" /> {x.titel} <ChevronRight className="ml-auto h-6 w-6 shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>

      <AppVak t={t} formulier={open && !APP_LINK} />
    </main>
  );
}

/** Wat de site kan en wat de app meer kan. `id="app"`: hier komen alle knoppen over de app uit. */
function AppVak({ t, formulier }: { t: T; formulier: boolean }) {
  const rijen = [
    [t("Je week laten vullen"), t("1 per maand"), t("2 per maand")],
    [t("Recepten uit video’s"), t("1 per week"), t("5, daarna 1 per week")],
    [t("Winkels vergelijken"), t("nee"), t("3 keer per maand")],
    [t("Je koelkast bijhouden"), t("nee"), t("ja")],
    [t("Delen met vrienden"), t("nee"), t("ja")],
  ];
  return (
    <section id="app" aria-labelledby="app-kop" className="mt-14 scroll-mt-16 bg-tag text-on-tag md:mt-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[1fr_1.3fr] md:items-center md:gap-14 md:py-16">
        <div>
          <h2 id="app-kop" className="font-serif text-4xl leading-tight">{t("In de app kan ik meer voor je doen")}</h2>
          <p className="mt-3 text-lg">{t("De app is gratis. Log in met hetzelfde account en je recepten staan er meteen.")}</p>
          <div className="mt-6">{formulier ? <MeldAan /> : <AppKnop className="w-full !bg-ink-deep !text-on-ink sm:w-auto" />}</div>
        </div>
        <table className="w-full text-left text-[17px]">
          <thead>
            <tr>
              <td />
              <th scope="col" className="w-[28%] py-2 pr-2">{t("Deze site")}</th>
              <th scope="col" className="w-[32%] py-2">{t("De app, gratis")}</th>
            </tr>
          </thead>
          <tbody>
            {rijen.map(([wat, site, app]) => (
              <tr key={wat} className="border-t border-on-tag/25 align-top">
                <th scope="row" className="py-3 pr-2 font-normal">{wat}</th>
                <td className="py-3 pr-2">{site}</td>
                <td className="py-3 font-bold">{app === t("ja") ? <Check className="h-6 w-6" strokeWidth={3} role="img" aria-label={app} /> : app}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
