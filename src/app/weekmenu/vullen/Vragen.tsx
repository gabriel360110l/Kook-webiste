"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Ban, Beef, Bean, Check, Drumstick, Egg, Fish, Ham, Leaf, Milk, Minus, Nut, Plus, Salad, Shrimp, Sprout, Wheat, X, type LucideIcon } from "lucide-react";
import { useLocale, useT } from "@/components/I18nProvider";
import { aanbevolen, aantalGerechten, kandidaten, laagste } from "@/lib/budget/reken";
import { MAX_BUDGET, MAX_PERSONEN, MIN_BUDGET, WINKELS, winkelNaam, type Allergeen, type Dieet, type Gerecht, type Soort, type Voorkeuren } from "@/lib/budget/types";
import { addDays, dayName, weekLabel } from "@/lib/week";
import { Keuken } from "./Keuken";
import { Prijskaartje, veer } from "./delen";

type Stap = "winkel" | "dagen" | "koken" | "personen" | "dieet" | "zonder" | "soorten" | "keuken" | "budget";

const DIEET: { id: Dieet; label: string; icon: LucideIcon }[] = [
  { id: "alles", label: "Ik eet alles", icon: Drumstick },
  { id: "pesco", label: "Vis, geen vlees", icon: Fish },
  { id: "vega", label: "Vegetarisch", icon: Salad },
  { id: "vegan", label: "Veganistisch", icon: Sprout },
];
const ZONDER: { id: Allergeen; label: string; icon: LucideIcon }[] = [
  { id: "gluten", label: "Zonder gluten", icon: Wheat },
  { id: "melk", label: "Zonder zuivel", icon: Milk },
  { id: "noten", label: "Zonder noten en pinda's", icon: Nut },
  { id: "ei", label: "Zonder ei", icon: Egg },
  { id: "schaaldieren", label: "Zonder schaaldieren", icon: Shrimp },
  { id: "sesam", label: "Zonder sesam", icon: Leaf },
  { id: "soja", label: "Zonder soja", icon: Bean },
];
const SOORT: { id: Soort; label: string; icon: LucideIcon }[] = [
  { id: "kip", label: "Kip", icon: Drumstick },
  { id: "rund", label: "Rundvlees", icon: Beef },
  { id: "varken", label: "Varkensvlees", icon: Ham },
  { id: "vis", label: "Vis", icon: Fish },
];

function Keuze({ aan, onClick, icon: Icon, children, uitleg, extra }: { aan: boolean; onClick: () => void; icon?: LucideIcon; children: React.ReactNode; uitleg?: string; extra?: string }) {
  return (
    <motion.button
      type="button"
      aria-pressed={aan}
      onClick={onClick}
      initial={false}
      animate={{ scale: aan ? 1.02 : 1 }}
      transition={veer}
      className={`flex min-h-[68px] w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left font-semibold transition-colors ${aan ? "bg-receipt text-on-receipt" : "bg-on-panel/10 text-on-panel hover:bg-on-panel/15"}`}
    >
      {Icon && <Icon className={`h-7 w-7 shrink-0 `} strokeWidth={1.75} aria-hidden="true" />}
      <span className="min-w-0 flex-1 leading-snug">
        {children}
        {uitleg && <span className={`mt-0.5 block text-[15px] font-normal ${aan ? "text-on-receipt/80" : "text-on-panel/80"}`}>{uitleg}</span>}
      </span>
      {extra && <span className={`shrink-0 text-[15px] font-normal ${aan ? "text-on-receipt/80" : "text-on-panel/80"}`}>{extra}</span>}
      {aan && !extra && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

function Teller({ waarde, min, max, onZet, minder, meer }: { waarde: number; min: number; max: number; onZet: (n: number) => void; minder: string; meer: string }) {
  const knop = "grid h-14 w-14 place-items-center rounded-xl bg-on-panel/15 transition hover:bg-on-panel/25 disabled:opacity-35";
  return (
    <div className="mt-6 flex items-center justify-center gap-6">
      <button type="button" className={knop} disabled={waarde <= min} onClick={() => onZet(waarde - 1)} aria-label={minder}><Minus className="h-6 w-6" /></button>
      <span className="w-16 text-center font-serif text-6xl font-extrabold tabular-nums" aria-live="polite">{waarde}</span>
      <button type="button" className={knop} disabled={waarde >= max} onClick={() => onZet(waarde + 1)} aria-label={meer}><Plus className="h-6 w-6" /></button>
    </div>
  );
}

/** Voor elke persoon een bord aan tafel, met een gerecht erop. */
function Tafel({ personen, fotos }: { personen: number; fotos: string[] }) {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-2 aspect-square w-full max-w-[290px] rounded-full bg-tag">
      <AnimatePresence initial={false}>
        {Array.from({ length: personen }, (_, i) => {
          const hoek = (i / personen) * Math.PI * 2 - Math.PI / 2;
          const straal = personen === 1 ? 0 : 33;
          return (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -90, left: `${50 + Math.cos(hoek) * straal}%`, top: `${50 + Math.sin(hoek) * straal}%` }}
              animate={{ scale: 1, rotate: 0, left: `${50 + Math.cos(hoek) * straal}%`, top: `${50 + Math.sin(hoek) * straal}%` }}
              exit={{ scale: 0, opacity: 0 }}
              transition={veer}
              className="absolute -ml-[10.5%] -mt-[10.5%] grid h-[21%] w-[21%] place-items-center rounded-full bg-receipt shadow-md"
            >
              { }
              {fotos[i % fotos.length] && <img src={fotos[i % fotos.length]} alt="" className="h-[64%] w-[64%] rounded-full object-cover" />}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function Vragen({
  v,
  zet,
  gerechten,
  maandag,
  dezeMaandag,
  vandaagIndex,
  onMaandag,
  onKlaar,
  onVegen,
  begin,
}: {
  /** Voorkeuren, met alleen de dagen die nog niet voorbij zijn. */
  v: Voorkeuren;
  zet: (deel: Partial<Voorkeuren>) => void;
  gerechten: Gerecht[];
  maandag: string;
  dezeMaandag: string;
  vandaagIndex: number;
  onMaandag: (m: string) => void;
  onKlaar: () => void;
  onVegen: () => void;
  begin: "winkel" | "budget";
}) {
  const t = useT();
  const locale = useLocale();
  const [stap, setStap] = useState<Stap>(begin);
  const [richting, setRichting] = useState(1);
  const kop = useRef<HTMLHeadingElement>(null);
  const eerste = useRef(true);
  const vleesvrij = v.dieet === "vega" || v.dieet === "vegan" || v.dieet === "pesco";
  const stappen: Stap[] = ["winkel", "dagen", "koken", "personen", "dieet", "zonder", ...(vleesvrij ? [] : (["soorten"] as Stap[])), "keuken", "budget"];
  const nr = stappen.indexOf(stap);

  useEffect(() => {
    if (eerste.current) eerste.current = false;
    else kop.current?.focus({ preventScroll: true });
  }, [stap]);

  const ga = (n: number) => {
    setRichting(n);
    setStap(stappen[nr + n]);
  };
  const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x]);

  const over = useMemo(() => kandidaten(gerechten, v).length, [gerechten, v]);
  const min = useMemo(() => (stap === "budget" ? laagste(gerechten, v) : null), [stap, gerechten, v]);
  const tip = useMemo(() => (stap === "budget" ? aanbevolen(gerechten, v) : null), [stap, gerechten, v]);
  const vanaf = useMemo(() => (stap === "winkel" ? Object.fromEntries(WINKELS.map((w) => [w.id, laagste(gerechten, { ...v, winkel: w.id })])) : {}), [stap, gerechten, v]);
  const fotos = useMemo(() => gerechten.filter((g) => g.foto.startsWith("/")).slice(0, 8).map((g) => g.foto), [gerechten]);

  const fout =
    stap === "dagen" && !v.dagen.length
      ? t("Kies minstens één dag.")
      : stap === "soorten" && !v.soorten.length && over === 0
        ? t("Kies minstens één soort.")
        : stap === "keuken" && !v.apparaten.length
          ? t("Kies minstens één apparaat.")
          : over === 0 && stap !== "winkel"
            ? t("Met deze keuzes hebben we nog geen gerechten. Zet er een uit.")
            : "";

  const titel: Record<Stap, string> = {
    winkel: t("Waar doe je boodschappen?"),
    dagen: t("Wanneer kook je?"),
    koken: t("Hoe kook je het liefst?"),
    personen: t("Met hoeveel eten jullie?"),
    dieet: t("Wat eet je?"),
    zonder: t("Heb je een allergie?"),
    soorten: t("Welk vlees en vis lust je?"),
    keuken: t("Wat heb je in je keuken?"),
    budget: t("Wat is je weekbudget?"),
  };

  const volgende = addDays(dezeMaandag, 7);
  const isDeze = maandag === dezeMaandag;
  const kan = (d: number) => !isDeze || d >= vandaagIndex;
  const setDagen = (d: number[]) => zet({ dagen: d.filter(kan).sort((a, b) => a - b) });
  const setjes: [string, number[]][] = [
    ["Elke dag", [0, 1, 2, 3, 4, 5, 6]],
    ["Werkdagen", [0, 1, 2, 3, 4]],
    ["Weekend", [5, 6]],
  ];

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-panel text-on-panel">
      <header className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
        <button type="button" onClick={() => ga(-1)} disabled={nr === 0} aria-label={t("Vorige vraag")} className="grid h-11 w-11 place-items-center rounded-xl transition hover:bg-on-panel/10 disabled:invisible"><ArrowLeft className="h-6 w-6" /></button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-on-panel/20" role="progressbar" aria-label={t("Vraag {n} van {m}", { n: nr + 1, m: stappen.length })} aria-valuemin={1} aria-valuemax={stappen.length} aria-valuenow={nr + 1}>
          <motion.div className="h-full rounded-full bg-tag" initial={false} animate={{ width: `${((nr + 1) / stappen.length) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
        <Link href="/weekmenu" aria-label={t("Sluiten")} className="grid h-11 w-11 place-items-center rounded-xl transition hover:bg-on-panel/10"><X className="h-6 w-6" /></Link>
      </header>

      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait" initial={false} custom={richting}>
          <motion.div
            key={stap}
            initial={{ opacity: 0, x: 40 * richting }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 * richting }}
            transition={{ duration: 0.18 }}
            className="mx-auto w-full max-w-2xl px-5 pb-10 pt-4"
          >
            <h1 ref={kop} tabIndex={-1} className="mb-6 font-serif text-4xl font-bold leading-[1.05] outline-none sm:text-5xl">{titel[stap]}</h1>

            {stap === "winkel" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {WINKELS.map((w) => (
                  <Keuze key={w.id} aan={v.winkel === w.id} onClick={() => zet({ winkel: w.id })} extra={vanaf[w.id] ? t("vanaf € {n}", { n: Math.ceil(vanaf[w.id]!) }) : undefined}>{w.naam}</Keuze>
                ))}
              </div>
            )}

            {stap === "dagen" && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  {[dezeMaandag, volgende].map((m, i) => (
                    <Keuze key={m} aan={maandag === m} onClick={() => onMaandag(m)} uitleg={weekLabel(m, locale)}>{i ? t("Volgende week") : t("Deze week")}</Keuze>
                  ))}
                </div>
                <div className="mt-8 grid grid-cols-7 gap-1.5 sm:gap-3">
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                    const aan = v.dagen.includes(d);
                    const dag = addDays(maandag, d);
                    return (
                      <button key={d} type="button" disabled={!kan(d)} aria-pressed={aan} aria-label={dayName(dag, "long", locale)} onClick={() => setDagen(wissel(v.dagen, d))} className="grid justify-items-center gap-2 disabled:opacity-35">
                        <motion.span initial={false} animate={{ scale: aan ? 1 : 0.72 }} transition={veer} className={`grid aspect-square w-full place-items-center rounded-full transition-colors ${aan ? "bg-tag text-on-tag" : "bg-on-panel/20"}`}>
                          {aan && <Check className="h-5 w-5" aria-hidden="true" />}
                        </motion.span>
                        <span className="text-[15px]" aria-hidden="true">{dayName(dag, "short", locale).replace(".", "")}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {setjes.filter(([, d]) => d.some(kan)).map(([naam, d]) => (
                    <button key={naam} type="button" onClick={() => setDagen(d)} className="min-h-11 rounded-xl border border-on-panel/40 px-4 font-semibold transition hover:bg-on-panel/10">{t(naam)}</button>
                  ))}
                </div>
              </>
            )}

            {stap === "koken" && (
              <div className="grid gap-2.5">
                <Keuze aan={!v.vooruit} onClick={() => zet({ vooruit: false })} uitleg={t("Elke dag een ander gerecht.")}>{t("Elke dag vers")}</Keuze>
                <Keuze aan={v.vooruit} onClick={() => zet({ vooruit: true })} uitleg={t("Je kookt een grote pan en eet er twee dagen van.")}>{t("Ik kook vooruit")}</Keuze>
              </div>
            )}

            {stap === "personen" && (
              <>
                <Tafel personen={v.personen} fotos={fotos} />
                <Teller waarde={v.personen} min={1} max={MAX_PERSONEN} onZet={(n) => zet({ personen: n })} minder={t("Minder personen")} meer={t("Meer personen")} />
                <p className="mt-3 text-center text-on-panel/80">{v.personen === MAX_PERSONEN ? t("Meer dan {n} personen kan niet.", { n: MAX_PERSONEN }) : "\u00a0"}</p>
              </>
            )}

            {stap === "dieet" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {DIEET.map((d) => <Keuze key={d.id} aan={v.dieet === d.id} onClick={() => zet({ dieet: d.id })} icon={d.icon}>{t(d.label)}</Keuze>)}
              </div>
            )}

            {stap === "zonder" && (
              <>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Keuze aan={!v.zonder.length} onClick={() => zet({ zonder: [] })} icon={Ban}>{t("Geen allergie")}</Keuze>
                  {ZONDER.map((z) => <Keuze key={z.id} aan={v.zonder.includes(z.id)} onClick={() => zet({ zonder: wissel(v.zonder, z.id) })} icon={z.icon}>{t(z.label)}</Keuze>)}
                </div>
                <p className="mt-5 max-w-prose text-on-panel/85">{t("Wij kijken alleen naar de ingrediënten in het recept. Lees daarom altijd zelf de verpakking. Je keuze blijft op dit apparaat.")}</p>
              </>
            )}

            {stap === "soorten" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {SOORT.map((s) => <Keuze key={s.id} aan={v.soorten.includes(s.id)} onClick={() => zet({ soorten: wissel(v.soorten, s.id) })} icon={s.icon}>{t(s.label)}</Keuze>)}
              </div>
            )}

            {stap === "keuken" && <Keuken aan={v.apparaten} onWissel={(a) => zet({ apparaten: wissel(v.apparaten, a) })} />}

            {stap === "budget" && (
              <div>
                <div className="flex justify-center py-6"><Prijskaartje bedrag={v.budget} rond className="text-8xl" /></div>
                <input type="range" min={MIN_BUDGET} max={Math.max(120, Math.min(MAX_BUDGET, (tip ?? 60) * 2.5))} step={5} value={v.budget} onChange={(e) => zet({ budget: Number(e.target.value) })} aria-label={titel.budget} aria-valuetext={`€ ${v.budget}`} className="h-12 w-full accent-tag focus-visible:outline-3 focus-visible:outline-tag" />
                {min !== null && (
                  <p className="mt-3 min-h-[3.2em] max-w-prose" aria-live="polite">
                    {v.budget < min
                      ? t("Dit is krap. Bij {winkel} lukt het vanaf ongeveer € {n}. We zoeken dan het goedkoopste menu.", { winkel: winkelNaam(v.winkel), n: Math.ceil(min) })
                      : t("Dat lukt bij {winkel}. Het is ongeveer € {n} per persoon per dag.", { winkel: winkelNaam(v.winkel), n: (v.budget / v.personen / Math.max(1, v.dagen.length)).toFixed(2).replace(".", ",") })}
                  </p>
                )}
                {tip !== null && tip !== v.budget && (
                  <button type="button" onClick={() => zet({ budget: Math.min(tip, MAX_BUDGET) })} className="mt-1 min-h-11 rounded-xl border border-on-panel/40 px-4 font-semibold transition hover:bg-on-panel/10">{t("Neem ons advies: € {n}", { n: Math.min(tip, MAX_BUDGET) })}</button>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="border-t border-on-panel/15 bg-panel px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto grid max-w-2xl gap-2.5">
          {fout && <p role="alert" className="font-semibold">{fout}</p>}
          {stap === "budget" ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button type="button" disabled={over === 0 || !aantalGerechten(v)} onClick={onKlaar} className="min-h-14 rounded-xl bg-tag px-6 text-lg font-bold text-on-tag disabled:opacity-50">{t("Vul mijn week")}</button>
              <button type="button" disabled={over === 0 || !aantalGerechten(v)} onClick={onVegen} className="min-h-14 rounded-xl border-2 border-on-panel/50 px-6 text-lg font-bold disabled:opacity-50">{t("Zelf kiezen met vegen")}</button>
            </div>
          ) : (
            <button type="button" disabled={!!fout} onClick={() => ga(1)} className="min-h-14 rounded-xl bg-tag px-6 text-lg font-bold text-on-tag disabled:opacity-50">{t("Doorgaan")}</button>
          )}
        </div>
      </footer>
    </div>
  );
}
