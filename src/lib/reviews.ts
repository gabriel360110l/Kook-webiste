// Regels en weergave voor sterren en reviews. Pure functies, getest in __tests__/reviews.test.ts.
// De database controleert dezelfde regels nog een keer (supabase/migrations/*_reviews.sql).
import { containsBlockedWord, containsLink } from "./openbaar";

export const REVIEW_MAX = 1000;
export const REPLY_MAX = 500;

/** Foutmelding (Nederlands, ook i18n-sleutel) of null als de review goed is. */
export function reviewProblem(stars: number, body: string): string | null {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return "Kies 1 tot 5 sterren.";
  const text = body.trim();
  if (text.length > REVIEW_MAX) return "Je review mag maximaal 1000 tekens zijn.";
  if (containsLink(text)) return "Links zijn niet toegestaan in een review.";
  if (containsBlockedWord(text)) return "Je review bevat een woord dat niet is toegestaan.";
  return null;
}

export function replyProblem(text: string): string | null {
  const t = text.trim();
  if (t.length > REPLY_MAX) return "Je antwoord mag maximaal 500 tekens zijn.";
  if (containsLink(t)) return "Links zijn niet toegestaan in een antwoord.";
  if (containsBlockedWord(t)) return "Je antwoord bevat een woord dat niet is toegestaan.";
  return null;
}

/** Waarom iemand (nog) geen review kan schrijven. Sleutels komen uit de database. */
export const REVIEW_BLOCKED: Record<string, string> = {
  login: "Log in om een review te schrijven.",
  eigen: "Dit is je eigen recept.",
  profiel_nodig: "Kies eerst een gebruikersnaam. Je review staat er met die naam bij.",
  email: "Bevestig eerst je e-mailadres. Kijk in je mail.",
  te_nieuw: "Nieuwe accounts kunnen na een dag reviews schrijven. Zo houden we nepreviews buiten.",
  geblokkeerd: "Je account mag geen reviews schrijven.",
  onbekend: "Dit recept is niet meer openbaar.",
  sterren: "Kies 1 tot 5 sterren.",
  te_lang: "Je review mag maximaal 1000 tekens zijn.",
  te_veel: "Je hebt vandaag al veel reviews geschreven. Probeer het morgen weer.",
};

/** Hoe vol elke ster is (0, 0,5 of 1), afgerond op halve sterren: 4,3 wordt vier en een halve. */
export function starFills(avg: number): number[] {
  const half = Math.round(Math.min(5, Math.max(0, avg)) * 2) / 2;
  return [0, 1, 2, 3, 4].map((i) => Math.min(1, Math.max(0, half - i)));
}

/** "4,3" (nl) of "4.3" (en), altijd één cijfer achter de komma. */
export function formatRating(avg: number, locale: "nl" | "en" = "nl"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(avg);
}

/** Verdeling van sterren voor het staafje bij de samenvatting: [vijf, vier, drie, twee, een]. */
export function starCounts(reviews: { stars: number }[]): number[] {
  const out = [0, 0, 0, 0, 0];
  for (const r of reviews) if (r.stars >= 1 && r.stars <= 5) out[5 - r.stars]++;
  return out;
}

/**
 * Bayesiaans gemiddelde, zoals de database het ook rekent: elk recept begint met
 * 5 denkbeeldige reviews op het gemiddelde van de site. Gemaakt telt 1, anders 0,5.
 */
export function bayesScore(reviews: { stars: number; made_it: boolean }[], siteMean: number, prior = 5): number {
  let weight = 0;
  let sum = 0;
  for (const r of reviews) {
    const w = r.made_it ? 1 : 0.5;
    weight += w;
    sum += w * r.stars;
  }
  return (prior * siteMean + sum) / (prior + weight);
}
