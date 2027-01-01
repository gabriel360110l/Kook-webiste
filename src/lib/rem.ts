/** Hoe vaak iemand iets mag doen, en in hoeveel tijd. Ruim genoeg voor gewoon gebruik. */
export const GRENZEN = {
  ophalen: { keer: 30, binnenMs: 10 * 60_000 },
  vertalen: { keer: 20, binnenMs: 10 * 60_000 },
} as const;

export type RemSoort = keyof typeof GRENZEN;

const pogingen = new Map<string, number[]>();

/**
 * Mag deze persoon dit nu nog een keer doen? Telt in het geheugen van de server. Draaien er meer
 * servers tegelijk, dan telt elke server apart: een rem tegen robots, geen harde grens.
 */
export function magNog(soort: RemSoort, wie: string, nu = Date.now()): boolean {
  const { keer, binnenMs } = GRENZEN[soort];
  const sleutel = `${soort}:${wie}`;
  const recent = (pogingen.get(sleutel) ?? []).filter((t) => t > nu - binnenMs);
  const mag = recent.length < keer;
  if (mag) recent.push(nu);
  pogingen.set(sleutel, recent);
  // Oude tellingen opruimen, zodat het geheugen niet volloopt.
  if (pogingen.size > 5000) for (const [k, v] of pogingen) if (v[v.length - 1] < nu - 10 * 60_000) pogingen.delete(k);
  return mag;
}
