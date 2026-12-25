// Wanneer en waar Bietje even opduikt met een tip over de app. Alleen voor wie is ingelogd.

const MINUUT = 60_000;
export const TIPS = {
  /** Na zoveel pagina's, of na zoveel tijd op de site. */
  paginas: 3,
  naMs: 4 * MINUUT,
  /** Daarna blijft Bietje minstens zo lang weg. */
  rustMs: 8 * MINUUT,
  perDag: 4,
  /** Eerst even rustig kijken, dan pas de tip. */
  wachtMs: 5_000,
};
export const TIPS_KEY = "bietje-tips";

export type TipStand = { dag: string; aantal: number; paginas: number; sinds: number; laatst: number; vorige: string };

export function leesTips(raw: string | null, dag: string, nu: number): TipStand {
  let s: Partial<TipStand> = {};
  try {
    s = JSON.parse(raw ?? "null") ?? {};
  } catch {
    /* kapot: opnieuw beginnen */
  }
  const getal = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0);
  const zelfdeDag = s.dag === dag;
  return {
    dag,
    aantal: zelfdeDag ? getal(s.aantal) : 0,
    paginas: zelfdeDag ? getal(s.paginas) : 0,
    sinds: zelfdeDag ? getal(s.sinds) || nu : nu,
    // Staat de klok terug? Dan niet eeuwig wachten.
    laatst: Math.min(getal(s.laatst), nu),
    vorige: typeof s.vorige === "string" ? s.vorige : "",
  };
}

export function isTijdVoorTip(s: TipStand, nu: number): boolean {
  if (s.aantal >= TIPS.perDag || (s.laatst && nu - s.laatst < TIPS.rustMs)) return false;
  return s.paginas >= TIPS.paginas || nu - s.sinds >= TIPS.naMs;
}

export const naTip = (s: TipStand, tip: string, nu: number): TipStand => ({ ...s, aantal: s.aantal + 1, paginas: 0, sinds: nu, laatst: nu, vorige: tip });

export type Plek = "recept" | "mijn" | "ontdek" | "week" | "lijst" | "huis" | "zoek";

/** Op de startpagina staat Bietje al. Bij formulieren, je account en de regels storen we niet. */
export function plekVan(pad: string): Plek | null {
  if (/^\/recepten\/(nieuw|[^/]+\/bewerken)$/.test(pad) || pad.startsWith("/weekmenu/vullen")) return null;
  if (pad === "/recepten") return "mijn";
  if (pad === "/recepten/ontdek") return "ontdek";
  if (pad === "/recepten/in-huis") return "huis";
  if (/^\/(recepten|recept|gerecht|r)\/./.test(pad)) return "recept";
  if (pad === "/weekmenu") return "week";
  if (pad.startsWith("/boodschappen")) return "lijst";
  if (pad === "/zoeken") return "zoek";
  return null;
}
