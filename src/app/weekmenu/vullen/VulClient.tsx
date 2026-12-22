"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/I18nProvider";
import { aantalGerechten, kandidaten, vulWeek } from "@/lib/budget/reken";
import { STANDAARD, type Gerecht, type Voorkeuren } from "@/lib/budget/types";
import { leesBewaard, VOORKEUREN_KEY, type Bewaard, type BewaardeWeek } from "@/lib/budget/voorkeuren";
import { addDays, mondayOf } from "@/lib/week";
import { Confetti } from "./delen";
import { Vegen } from "./Vegen";
import { Vragen } from "./Vragen";
import { WeekResultaat } from "./WeekResultaat";
import { Zoeken } from "./Zoeken";

type Scherm = "laden" | "vragen" | "vegen" | "zoeken" | "week";

export function VulClient({ gerechten, today, gevraagd }: { gerechten: Gerecht[]; today: string; gevraagd: string | null }) {
  const t = useT();
  const dezeMaandag = mondayOf(today);
  const vandaagIndex = [0, 1, 2, 3, 4, 5, 6].findIndex((d) => addDays(dezeMaandag, d) === today);
  const [scherm, setScherm] = useState<Scherm>("laden");
  const [voorkeuren, setVoorkeuren] = useState<Voorkeuren>(STANDAARD);
  const [maandag, setMaandag] = useState(dezeMaandag);
  const [week, setWeek] = useState<BewaardeWeek | null>(null);
  const [terug, setTerug] = useState(false);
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
    const v = b?.voorkeuren ?? STANDAARD;
    const w = b?.week;
    if (b) setVoorkeuren(v);
    setTerug(!!b);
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

  const vul = (gekozen: Gerecht[], vast: string[]) => {
    const n = aantalGerechten(vraagV);
    const plek = Array.from({ length: n }, (_, i) => gekozen[i] ?? null);
    const k = vulWeek(gerechten, vraagV, plek);
    if (!k) return;
    zetWeek({ maandag, dagen: vraagV.dagen, gerechten: k.gerechten.map((g) => g.id), vast });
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
          onKlaar={() => vul([], [])}
          onVegen={() => setScherm("vegen")}
          begin={terug ? "budget" : "winkel"}
        />
      </main>
    );

  if (scherm === "vegen") return <main><h1 className="sr-only">{t("Zelf kiezen met vegen")}</h1><Vegen v={vraagV} gerechten={gerechten} onStop={() => { setTerug(true); setScherm("vragen"); }} onKlaar={(g) => vul(g, g.map((x) => x.id))} /></main>;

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
        onWeek={zetWeek}
        onWinkel={(winkel) => zet({ winkel })}
        onAanpassen={() => {
          setTerug(false);
          setFeest(false);
          setMaandag(over(week.maandag, voorkeuren.dagen).length ? week.maandag : addDays(dezeMaandag, 7));
          setScherm("vragen");
        }}
      />
    </>
  );
}
