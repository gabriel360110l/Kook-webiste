"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/I18nProvider";
import { aantalGerechten, kandidaten, vulWeek } from "@/lib/budget/reken";
import { STANDAARD, type Gerecht, type Voorkeuren, type WinkelId } from "@/lib/budget/types";
import { leesBewaard, VOORKEUREN_KEY, type Bewaard, type BewaardeWeek } from "@/lib/budget/voorkeuren";
import { addDays, mondayOf } from "@/lib/week";
import { Confetti } from "./delen";
import { Vegen } from "./Vegen";
import { Vragen } from "./Vragen";
import { WeekResultaat } from "./WeekResultaat";
import { Zoeken } from "./Zoeken";

type Scherm = "laden" | "vragen" | "vegen" | "zoeken" | "week";

export function VulClient({
  gerechten,
  today,
  gevraagd,
  winkel,
  gast,
}: {
  gerechten: Gerecht[];
  today: string;
  /** Maandag van de week die in het adres staat. */
  gevraagd: string | null;
  /** Al gekozen op de startpagina. */
  winkel: WinkelId | null;
  gast: boolean;
}) {
  const t = useT();
  const dezeMaandag = mondayOf(today);
  const vandaagIndex = [0, 1, 2, 3, 4, 5, 6].findIndex((d) => addDays(dezeMaandag, d) === today);
  const [scherm, setScherm] = useState<Scherm>("laden");
  const [voorkeuren, setVoorkeuren] = useState<Voorkeuren>(STANDAARD);
  const [maandag, setMaandag] = useState(dezeMaandag);
  const [week, setWeek] = useState<BewaardeWeek | null>(null);
  const [begin, setBegin] = useState<"winkel" | "dagen" | "budget">("winkel");
  const [eerder, setEerder] = useState(false);
  const [feest, setFeest] = useState(false);

  // Wat voorbij is kun je niet meer vullen.
  const over = (m: string, dagen: number[]) => (m === dezeMaandag ? dagen.filter((d) => d >= vandaagIndex) : dagen);

  // Een gerecht uit Ontdek krijgt een ander id zodra het in je eigen kookboek staat.
  const vind = (id: string) => gerechten.find((g) => g.id === id) ?? gerechten.find((g) => g.ook === id);
  const huidig = (ids: string[]) => ids.flatMap((id) => vind(id)?.id ?? []);

  useEffect(() => {
    let b: Bewaard | null = null;
    try {
      b = leesBewaard(localStorage.getItem(VOORKEUREN_KEY));
    } catch {
      /* geen opslag */
    }
    const v = { ...(b?.voorkeuren ?? STANDAARD), ...(winkel && { winkel }) };
    const w = b?.week;
    setVoorkeuren(v);
    setEerder(!!w);
    setBegin(w ? "budget" : winkel ? "dagen" : "winkel");
    if (winkel) {
      bewaar(v, w ?? null);
      // Uit het adres halen, anders wint deze winkel bij herladen van een latere keuze.
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (w && w.maandag >= dezeMaandag && w.gerechten.length > 0 && w.gerechten.every((id) => vind(id)) && (!gevraagd || gevraagd === w.maandag)) {
      setWeek(w);
      setMaandag(w.maandag);
      setScherm("week");
      return;
    }
    const m = gevraagd && gevraagd >= dezeMaandag ? gevraagd : dezeMaandag;
    setMaandag(over(m, v.dagen).length ? m : addDays(dezeMaandag, 7));
    setScherm("vragen");
    // Alleen bij het openen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bewaar = (v: Voorkeuren, w: BewaardeWeek | null) => {
    try {
      localStorage.setItem(VOORKEUREN_KEY, JSON.stringify({ voorkeuren: v, week: w } satisfies Bewaard));
    } catch {
      /* geen opslag */
    }
  };
  const zet = (deel: Partial<Voorkeuren>) => {
    const v = { ...voorkeuren, ...deel };
    setVoorkeuren(v);
    bewaar(v, week);
  };
  const zetWeek = (w: BewaardeWeek) => {
    setWeek(w);
    bewaar(voorkeuren, w);
  };

  const vraagV: Voorkeuren = { ...voorkeuren, dagen: over(maandag, voorkeuren.dagen) };

  const vul = (gekozen: Gerecht[], vast: string[], budget = voorkeuren.budget) => {
    const nu = { ...vraagV, budget };
    const n = aantalGerechten(nu);
    const plek = Array.from({ length: n }, (_, i) => gekozen[i] ?? null);
    const k = vulWeek(gerechten, nu, plek);
    if (!k) return;
    const w = { maandag, dagen: nu.dagen, gerechten: k.gerechten.map((g) => g.id), vast };
    const alles = { ...voorkeuren, budget };
    setVoorkeuren(alles);
    setWeek(w);
    setEerder(true);
    bewaar(alles, w);
    setScherm("zoeken");
  };

  if (scherm === "laden") return <main className="min-h-[70vh]" aria-busy="true"><h1 className="sr-only">{t("Vul mijn week")}</h1></main>;

  if (scherm === "vragen")
    return (
      <main>
        <Vragen
          v={vraagV}
          zet={zet}
          gerechten={gerechten}
          maandag={maandag}
          dezeMaandag={dezeMaandag}
          vandaagIndex={vandaagIndex}
          onMaandag={(m) => {
            setMaandag(m);
            if (!over(m, voorkeuren.dagen).length) zet({ dagen: [0, 1, 2, 3, 4, 5, 6] });
          }}
          onKlaar={(budget) => vul([], [], budget)}
          onVegen={() => setScherm("vegen")}
          begin={begin}
          sluiten={gast ? "/" : "/weekmenu"}
          eersteKeer={!eerder}
        />
      </main>
    );

  if (scherm === "vegen") return <main><h1 className="sr-only">{t("Zelf kiezen met vegen")}</h1><Vegen v={vraagV} gerechten={gerechten} onStop={() => { setEerder(true); setBegin("budget"); setScherm("vragen"); }} onKlaar={(g) => vul(g, g.map((x) => x.id))} /></main>;

  if (scherm === "zoeken" || !week)
    return (
      <main>
        <Zoeken
          v={vraagV}
          gerechten={kandidaten(gerechten, vraagV)}
          onKlaar={() => {
            setFeest(true);
            setScherm("week");
            window.scrollTo(0, 0);
          }}
        />
      </main>
    );

  return (
    <>
      {feest && <Confetti />}
      <WeekResultaat
        v={{ ...voorkeuren, dagen: week.dagen }}
        week={{ ...week, gerechten: huidig(week.gerechten), vast: huidig(week.vast) }}
        alle={gerechten}
        today={today}
        nieuw={feest}
        gast={gast}
        onWeek={zetWeek}
        onWinkel={(winkel) => zet({ winkel })}
        onAanpassen={() => {
          setBegin("winkel");
          setFeest(false);
          setMaandag(over(week.maandag, voorkeuren.dagen).length ? week.maandag : addDays(dezeMaandag, 7));
          setScherm("vragen");
        }}
      />
    </>
  );
}
