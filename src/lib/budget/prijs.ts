import { ONTDEK_GERECHTEN } from "./index";
import { kosten } from "./reken";
import { WINKELS, type Gerecht } from "./types";

/** Tot dit bedrag per persoon noemen we een gerecht goedkoop. */
export const GOEDKOOP = 2;

/** Wat een portie ongeveer kost als je alles nog moet kopen: hele verpakkingen, gemiddeld over de vier winkels. */
export function prijsPerPersoon(g: Gerecht): number {
  return WINKELS.reduce((som, w) => som + kosten([g], w.id, g.porties), 0) / WINKELS.length / g.porties;
}

/** Prijs per persoon van een Ontdek-recept (slug). Staat het er niet in, dan kennen we niet elk ingrediënt. */
export const ONTDEK_PRIJS: ReadonlyMap<string, number> = new Map(ONTDEK_GERECHTEN.map((g) => [g.id.slice("ontdek:".length), prijsPerPersoon(g)]));

export const isGoedkoop = (prijs: number | null | undefined) => typeof prijs === "number" && Math.round(prijs * 100) <= GOEDKOOP * 100;
