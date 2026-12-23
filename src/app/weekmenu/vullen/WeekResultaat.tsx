"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarCheck, Clock, ExternalLink, Flame, Lock, LockOpen, RefreshCw, Settings2, Share2, Shuffle, ShoppingBasket } from "lucide-react";
import { useLocale, useT } from "@/components/I18nProvider";
import { Prijskaartje } from "@/components/Prijskaartje";
import { RecipeImage } from "@/components/RecipeImage";
import { useToast } from "@/components/Toast";
import { PRIJS_DATUM } from "@/lib/budget/producten";
import { ahLink, boodschappen, euro, lijstTekst, maat, naarLijst, over, overDagen, perStuk, prijsPerMaaltijd, vergelijk, vulWeek, wissel, type Regel } from "@/lib/budget/reken";
import { winkelNaam, type Gerecht, type Voorkeuren, type WinkelId } from "@/lib/budget/types";
import type { BewaardeWeek } from "@/lib/budget/voorkeuren";
import { formatMinutes } from "@/lib/format";
import { addDays, dayName, weekLabel } from "@/lib/week";
import { addToShopping } from "../../boodschappen/actions";
import { bewaarWeek, type HoeBewaren } from "./actions";
import { veer } from "./delen";

export function WeekResultaat({
  v,
  week,
  alle,
  today,
  nieuw,
  gast,
  onWeek,
  onWinkel,
  onAanpassen,
}: {
  v: Voorkeuren;
  week: BewaardeWeek;
  alle: Gerecht[];
  today: string;
  /** Net gevuld: kaartjes komen één voor één binnen. */
  nieuw: boolean;
  /** Zonder account: bewaren kan alleen op dit apparaat. */
  gast: boolean;
  onWeek: (w: BewaardeWeek) => void;
  onWinkel: (w: WinkelId) => void;
  onAanpassen: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const [tab, setTab] = useState<"week" | "bon">("week");
  const [bezig, setBezig] = useState<"" | "menu" | "lijst">("");
  const [bezet, setBezet] = useState(0);
  const [gepland, setGepland] = useState(false);
  const [inHuis, setInHuis] = useState<Set<string>>(new Set());
  const [kastNodig, setKastNodig] = useState<Set<string>>(new Set());
  const gezien = useRef<Set<string>>(new Set(week.gerechten));

  const gerechten = useMemo(() => week.gerechten.flatMap((id) => alle.find((g) => g.id === id) ?? []), [week.gerechten, alle]);
  const menu = useMemo(() => overDagen(gerechten, v), [gerechten, v]);
  const regels = useMemo(() => boodschappen(menu, v.winkel, v.personen), [menu, v.winkel, v.personen]);
  const prijzen = useMemo(() => prijsPerMaaltijd(menu, v.winkel, v.personen), [menu, v.winkel, v.personen]);
  const winkels = useMemo(() => vergelijk(menu, v.personen), [menu, v.personen]);
  const kast = useMemo(() => [...new Set(gerechten.flatMap((g) => g.kast))], [gerechten]);
  const totaal = regels.reduce((s, r) => s + r.prijs, 0);
  const kopen = regels.filter((r) => !inHuis.has(r.product.id));
  const teBetalen = kopen.reduce((s, r) => s + r.prijs, 0);
  const rest = v.budget - totaal;
  const allesVast = gerechten.every((g) => week.vast.includes(g.id));

  const zetGerechten = (g: Gerecht[]) => {
    setGepland(false);
    setBezet(0);
    const ids = g.map((x) => x.id);
    ids.forEach((id) => gezien.current.add(id));
    onWeek({ ...week, gerechten: ids, vast: week.vast.filter((id) => ids.includes(id)) });
  };
  const wisselEen = (i: number) => {
    const na = wissel(alle, v, gerechten, i, gezien.current);
    if (na) zetGerechten(na);
    else toast({ text: t("Er past geen ander gerecht bij je keuzes.") });
  };
  const wisselAlles = () => {
    const k = vulWeek(alle, v, gerechten.map((g) => (week.vast.includes(g.id) ? g : null)));
    if (k) zetGerechten(k.gerechten);
  };
  const vast = (id: string) => onWeek({ ...week, vast: week.vast.includes(id) ? week.vast.filter((x) => x !== id) : [...week.vast, id] });
  const om = (set: Set<string>, id: string) => {
    const n = new Set(set);
    if (!n.delete(id)) n.add(id);
    return n;
  };

  const naarMenu = async (hoe: HoeBewaren) => {
    setBezig("menu");
    const rijen = menu.map((g, i) => ({ day: addDays(week.maandag, v.dagen[i]), id: g.id })).filter((r) => r.day >= today);
    const res = await bewaarWeek(rijen, v.personen, hoe).catch(() => ({ error: "Opslaan lukte niet." }) as Awaited<ReturnType<typeof bewaarWeek>>);
    setBezig("");
    if (res.error) return toast({ text: t(res.error) });
    if (res.bezet) return setBezet(res.bezet);
    setBezet(0);
    setGepland(true);
    toast({ text: t("Je week staat in je weekmenu"), href: `/weekmenu?week=${week.maandag}`, action: t("Bekijk") });
  };
  const naarBoodschappen = async () => {
    setBezig("lijst");
    const items = [...naarLijst(kopen), ...[...kastNodig].filter((k) => kast.includes(k)).map((name) => ({ name, quantity: null, unit: "" }))];
    const res = await addToShopping(items).catch(() => ({ error: "Toevoegen lukte niet." }) as Awaited<ReturnType<typeof addToShopping>>);
    setBezig("");
    if (res.error) return toast({ text: t(res.error) });
    toast({ text: t("Alles staat op je boodschappenlijst"), href: "/boodschappen", action: t("Naar lijst") });
  };
  const deel = async () => {
    const extra = [...kastNodig].filter((k) => kast.includes(k));
    const text = `${t("Boodschappen bij {winkel}", { winkel: winkelNaam(v.winkel) })}\n\n${lijstTekst(kopen, extra)}\n\n${t("Totaal ongeveer")} € ${euro(teBetalen)}`;
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      toast({ text: t("Je lijst is gekopieerd. Plak hem in een berichtje of notitie.") });
    } catch (e) {
      // Zelf weggeklikt is geen fout.
      if ((e as Error).name !== "AbortError") toast({ text: t("Delen lukte niet.") });
    }
  };
  const ah = v.winkel === "ah" ? ahLink(kopen) : null;
  const knop = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition disabled:opacity-60";

  return (
    <main className="mx-auto max-w-6xl px-5 pb-36 pt-8">
      <section className="rounded-3xl bg-panel p-5 text-on-panel sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <div>
            <h1 className="font-serif text-4xl font-bold leading-none sm:text-5xl">{t("Jouw week")}</h1>
            <p className="mt-2 text-lg">
              {weekLabel(week.maandag, locale)}, {t(v.personen === 1 ? "{n} persoon bij {winkel}" : "{n} personen bij {winkel}", { n: v.personen, winkel: winkelNaam(v.winkel) })}
            </p>
          </div>
          <div className="flex items-end gap-4">
            <Prijskaartje bedrag={totaal} tel className="text-6xl sm:text-7xl" />
          </div>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-on-panel/20" aria-hidden="true">
          <motion.div className="h-full rounded-full bg-tag" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (totaal / v.budget) * 100)}%` }} transition={{ duration: 0.7, ease: "easeOut" }} />
        </div>
        <p className="mt-2" aria-live="polite">
          {rest >= 0
            ? t("Ongeveer € {over} over van je € {budget}.", { over: euro(rest), budget: v.budget })
            : t("Dit is € {te} boven je budget van € {budget}. Een ander gerecht of een andere winkel kan helpen.", { te: euro(-rest), budget: v.budget })}
        </p>
        <div className="mt-5 grid gap-2.5 sm:flex sm:flex-wrap">
          {gast ? (
            <button type="button" onClick={() => setTab("bon")} className={`${knop} bg-tag text-on-tag`}><ShoppingBasket className="h-5 w-5" aria-hidden="true" /> {t("Bekijk de boodschappen")}</button>
          ) : (
            <button type="button" disabled={!!bezig} onClick={() => naarMenu("vraag")} className={`${knop} bg-tag text-on-tag`}>
              <CalendarCheck className="h-5 w-5" aria-hidden="true" /> {bezig === "menu" ? t("Bezig…") : gepland ? t("Staat in je weekmenu") : t("Zet in mijn weekmenu")}
            </button>
          )}
          <button type="button" disabled={allesVast} onClick={wisselAlles} className={`${knop} border border-on-panel/50 hover:bg-on-panel/10`}><Shuffle className="h-5 w-5" aria-hidden="true" /> {t("Andere gerechten")}</button>
          <button type="button" onClick={onAanpassen} className={`${knop} border border-on-panel/50 hover:bg-on-panel/10`}><Settings2 className="h-5 w-5" aria-hidden="true" /> {t("Keuzes aanpassen")}</button>
        </div>
        {bezet > 0 && (
          <div role="alert" className="mt-4 rounded-xl bg-on-panel/10 p-4">
            <p className="font-semibold">{t(bezet === 1 ? "Op {n} dag staat al iets in je weekmenu." : "Op {n} dagen staat al iets in je weekmenu.", { n: bezet })}</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button type="button" disabled={!!bezig} onClick={() => naarMenu("vervang")} className={`${knop} bg-receipt text-on-receipt`}>{t("Vervang dat")}</button>
              <button type="button" disabled={!!bezig} onClick={() => naarMenu("erbij")} className={`${knop} border border-on-panel/50`}>{t("Zet het erbij")}</button>
              <button type="button" onClick={() => setBezet(0)} className={`${knop} border border-on-panel/50`}>{t("Laat maar")}</button>
            </div>
          </div>
        )}
      </section>

      <div className="mt-6 inline-grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="group" aria-label={t("Kies wat je ziet")}>
        {(["week", "bon"] as const).map((x) => (
          <button key={x} type="button" aria-pressed={tab === x} onClick={() => setTab(x)} className={`min-h-11 rounded-lg px-6 font-semibold transition ${tab === x ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>{x === "week" ? t("Eten") : t("Kassabon")}</button>
        ))}
      </div>

      {tab === "week" ? (
        <>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {menu.map((g, i) => {
              const plek = v.vooruit ? Math.floor(i / 2) : i;
              const tweede = v.vooruit && i % 2 === 1;
              const isVast = week.vast.includes(g.id);
              const slug = g.id.replace(/^(ontdek|eigen):/, "");
              const href = g.id.startsWith("ontdek:") ? `/recepten/ontdek/${slug}` : `/recepten/${slug}`;
              return (
                <motion.li key={v.dagen[i]} initial={nieuw ? { opacity: 0, y: 26 } : false} animate={{ opacity: 1, y: 0 }} transition={{ ...veer, delay: nieuw ? i * 0.07 : 0 }} className="flex flex-col">
                  <h2 className="mb-1.5 font-semibold capitalize">{dayName(addDays(week.maandag, v.dagen[i]), "long", locale)}</h2>
                  <div className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card">
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <AnimatePresence initial={false}>
                        <motion.div key={g.id} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
                          <RecipeImage src={g.foto} title={g.titel} category="koken" />
                        </motion.div>
                      </AnimatePresence>
                      <motion.span key={`p-${g.id}`} initial={{ scale: 0, rotate: -14 }} animate={{ scale: 1, rotate: -3 }} transition={{ ...veer, delay: nieuw ? 0.25 + i * 0.07 : 0.15 }} className="absolute bottom-3 left-3 origin-bottom-left">
                        <Prijskaartje bedrag={prijzen[i]} tel={!nieuw} className="text-4xl shadow-md" />
                      </motion.span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-serif text-2xl font-semibold leading-tight"><Link href={href} className="underline-offset-4 hover:underline">{g.titel}</Link></h3>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
                        {g.minuten ? <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" /> {formatMinutes(g.minuten, locale)}</span> : null}
                        <span className="inline-flex items-center gap-1.5"><Flame className="h-4 w-4" aria-hidden="true" /> {t("{n} kcal", { n: g.voeding.kcal })}</span>
                      </p>
                      {tweede ? (
                        <p className="mt-auto pt-4 font-semibold">{t("Opwarmen, je kookte dit gisteren al.")}</p>
                      ) : (
                        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                          <button type="button" disabled={isVast} onClick={() => wisselEen(plek)} aria-label={t("Wissel {titel}", { titel: g.titel })} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-muted font-semibold transition hover:text-primary disabled:opacity-50"><RefreshCw className="h-4 w-4" aria-hidden="true" /> {t("Wissel")}</button>
                          <button type="button" aria-pressed={isVast} onClick={() => vast(g.id)} aria-label={t("Houd {titel} vast", { titel: g.titel })} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold transition ${isVast ? "bg-primary text-on-primary" : "bg-muted hover:text-primary"}`}>
                            {isVast ? <Lock className="h-4 w-4" aria-hidden="true" /> : <LockOpen className="h-4 w-4" aria-hidden="true" />} {isVast ? t("Staat vast") : t("Houd vast")}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
          <section className="mt-10 max-w-2xl border-t-2 border-foreground pt-5">
            <h2 className="font-serif text-3xl font-semibold">{t("Dezelfde week bij een andere winkel")}</h2>
            <ul className="mt-4 grid gap-2">
              {winkels.map((w) => (
                <li key={w.winkel}>
                  <button type="button" aria-pressed={w.winkel === v.winkel} onClick={() => onWinkel(w.winkel)} className={`grid min-h-12 w-full grid-cols-[7.5rem_1fr_auto] items-center gap-3 rounded-xl px-4 text-left transition ${w.winkel === v.winkel ? "bg-primary/10 font-semibold" : "hover:bg-muted"}`}>
                    <span>{winkelNaam(w.winkel)}</span>
                    <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-muted"><motion.span className="block h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${(w.prijs / winkels[winkels.length - 1].prijs) * 100}%` }} transition={{ duration: 0.6 }} /></span>
                    <span className="tabular-nums">€ {euro(w.prijs)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,480px)_1fr]">
          <Bon regels={regels} winkel={v.winkel} inHuis={inHuis} onHuis={(id) => setInHuis(om(inHuis, id))} teBetalen={teBetalen} />
          <div className="grid content-start gap-8">
            <div className="grid gap-2.5">
              {!gast && (
                <button type="button" disabled={!!bezig || (!kopen.length && !kastNodig.size)} onClick={naarBoodschappen} className={`${knop} bg-primary text-on-primary hover:bg-primary-hover`}><ShoppingBasket className="h-5 w-5" aria-hidden="true" /> {bezig === "lijst" ? t("Bezig…") : t("Zet op boodschappenlijst")}</button>
              )}
              <button type="button" disabled={!kopen.length && !kastNodig.size} onClick={deel} className={`${knop} ${gast ? "bg-primary text-on-primary hover:bg-primary-hover" : "border border-border bg-card hover:border-primary/40"}`}><Share2 className="h-5 w-5" aria-hidden="true" /> {t("Deel mijn lijst")}</button>
              {ah && (
                <>
                  <a href={ah.url} target="_blank" rel="noopener noreferrer" className={`${knop} border border-border bg-card hover:border-primary/40`}><ExternalLink className="h-5 w-5" aria-hidden="true" /> {t("Zet op mijn lijst bij Albert Heijn")}</a>
                  <p className="text-[15px] text-muted-foreground">
                    {t("Dit opent de site van Albert Heijn. Log daar in en kijk of alles klopt. Dit is een proef en hoort niet bij Albert Heijn.")}
                    {ah.mist.length > 0 && <> {t("Dit moet je daar zelf zoeken: {namen}.", { namen: ah.mist.join(", ") })}</>}
                  </p>
                </>
              )}
            </div>
            {kast.length > 0 && (
              <section className="border-t-2 border-foreground pt-5">
                <h2 className="font-serif text-2xl font-semibold">{t("Heb je dit al in huis?")}</h2>
                <p className="mt-1 max-w-prose text-muted-foreground">{t("Dit zit niet in de prijs. Tik aan wat op is, dan komt het ook op je lijst.")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {kast.map((k) => (
                    <button key={k} type="button" aria-pressed={kastNodig.has(k)} onClick={() => setKastNodig(om(kastNodig, k))} className={`min-h-11 rounded-xl px-4 font-medium transition ${kastNodig.has(k) ? "bg-tag text-on-tag" : "bg-muted"}`}>{k}</button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {gast && (
        <section className="mt-10 max-w-2xl border-t-2 border-foreground pt-5">
          <h2 className="font-serif text-3xl font-semibold">{t("Wil je deze week bewaren?")}</h2>
          <p className="mt-2 max-w-prose text-lg text-muted-foreground">{t("Je week staat nu alleen op dit apparaat. Met een gratis account zet je hem in je weekmenu en heb je je boodschappenlijst ook op je telefoon.")}</p>
          <Link href="/registreren?next=/weekmenu/vullen" className={`${knop} mt-4 bg-primary text-on-primary hover:bg-primary-hover`}>{t("Maak gratis een account")}</Link>
        </section>
      )}

      <p className="mt-10 max-w-prose text-[15px] text-muted-foreground">
        {t("Prijzen zijn een schatting van {datum}, uit een open prijslijst. In de winkel kan het anders zijn. Kcal is ook een schatting, per persoon.", {
          datum: new Date(`${PRIJS_DATUM}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", year: "numeric" }),
        })}
      </p>
    </main>
  );
}

function Bon({ regels, winkel, inHuis, onHuis, teBetalen }: { regels: Regel[]; winkel: WinkelId; inHuis: Set<string>; onHuis: (id: string) => void; teBetalen: number }) {
  const t = useT();
  return (
    <section aria-label={t("Kassabon")} className="bon-print">
      <div className="bg-receipt px-5 [color-scheme:light] pb-4 pt-6 text-on-receipt">
        <h2 className="text-center font-serif text-3xl font-extrabold">{winkelNaam(winkel)}</h2>
        <p className="mt-1 text-center text-[15px]">{t("Vink af wat je al in huis hebt.")}</p>
        <ul className="mt-4">
          {regels.map((r) => {
            const af = inHuis.has(r.product.id);
            const blijft = over(r);
            return (
              <li key={r.product.id} className="border-t border-dashed border-on-receipt/30">
                <label className="grid min-h-12 cursor-pointer grid-cols-[22px_1fr_auto] items-start gap-3 py-2.5">
                  <input type="checkbox" checked={af} onChange={() => onHuis(r.product.id)} className="mt-0.5 h-5 w-5 accent-on-receipt" />
                  <span className={`min-w-0 leading-snug ${af ? "line-through opacity-70" : ""}`}>
                    <span className="font-semibold">{r.aantal > 1 ? `${r.aantal} x ` : ""}{r.product.naam}</span>
                    <span className="block text-[15px]">
                      {[perStuk(r.product) ? "" : maat(r.inhoud, r.product.id), blijft ? t("{n} over", { n: blijft }) : "", r.geschat ? t("prijs geschat") : ""].filter(Boolean).join(", ")}
                    </span>
                  </span>
                  <span className={`tabular-nums ${af ? "line-through opacity-70" : ""}`}>{euro(r.prijs)}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className="flex items-center justify-between border-t-2 border-on-receipt pt-4 text-xl font-bold"><span>{t("Totaal ongeveer")}</span> <Prijskaartje bedrag={teBetalen} tel className="text-4xl" /></p>
      </div>
      <div aria-hidden="true" className="bon-rand h-2.5 rotate-180 bg-receipt" />
    </section>
  );
}
