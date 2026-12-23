import { ONTDEK_GERECHTEN } from "./index";
import { laagste, prijsPerMaaltijd, vulWeek } from "./reken";
import { STANDAARD, WINKELS, type Gerecht, type WinkelId } from "./types";

/** Vaste reeks "toevallige" getallen, zodat iedereen op dezelfde dag dezelfde week ziet. */
function zaad(n: number) {
  let s = (n % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

let vanaf: { id: WinkelId; naam: string; prijs: number }[] | null = null;
/** Vanaf welk bedrag een week lukt per winkel: 2 personen, 7 avonden. */
export function vanafPrijzen() {
  return (vanaf ??= WINKELS.map((w) => ({ ...w, prijs: Math.ceil(laagste(ONTDEK_GERECHTEN, { ...STANDAARD, winkel: w.id }) ?? 0) })));
}

export interface VoorbeeldWeek {
  winkel: string;
  personen: number;
  totaal: number;
  maaltijden: { gerecht: Gerecht; prijs: number }[];
}

let week: { dag: number; w: VoorbeeldWeek } | null = null;
/** Een echte week, uitgerekend zoals bij Vul mijn week. Elke dag een andere. */
export function voorbeeldWeek(nu = Date.now()): VoorbeeldWeek {
  const dag = Math.floor(nu / 86_400_000);
  if (week?.dag === dag) return week.w;
  const winkel = WINKELS[dag % WINKELS.length];
  const v = { ...STANDAARD, winkel: winkel.id, budget: 50 };
  const k = vulWeek(ONTDEK_GERECHTEN.filter((g) => g.foto), v, [], zaad(dag));
  const gerechten = k?.gerechten ?? [];
  const prijzen = prijsPerMaaltijd(gerechten, winkel.id, v.personen);
  const w = { winkel: winkel.naam, personen: v.personen, totaal: k?.prijs ?? 0, maaltijden: gerechten.map((gerecht, i) => ({ gerecht, prijs: prijzen[i] })) };
  week = { dag, w };
  return w;
}
