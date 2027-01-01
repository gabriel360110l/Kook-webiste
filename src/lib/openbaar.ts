// Regels voor openbare profielen en recepten. Pure functies, zodat ze te testen zijn.
// De database controleert de belangrijkste regels nog een keer (zie supabase/migrations/*_openbaar.sql).

export const RESERVED_USERNAMES = ["admin", "beheer", "beheerder", "kookboek", "moderator", "support", "help", "info", "recept", "recepten", "bietje", "bietje_app", "bietjeapp", "bietje_team", "team_bietje", "klantenservice", "helpdesk", "officieel"];

/** Maakt van wat iemand typt een geldige gebruikersnaam: kleine letters, cijfers en _. */
export function normalizeUsername(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s.-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 24);
}

/** Geeft een foutmelding (Nederlands, ook i18n-sleutel) of null als de naam goed is. */
export function usernameProblem(name: string): string | null {
  if (name.length < 3) return "Je gebruikersnaam moet minstens 3 tekens hebben.";
  if (!/^[a-z0-9_]{3,24}$/.test(name)) return "Gebruik alleen kleine letters, cijfers en _.";
  if (RESERVED_USERNAMES.includes(name)) return "Deze naam is gereserveerd. Kies een andere.";
  if (containsBlockedWord(name)) return "Deze naam is niet toegestaan.";
  return null;
}

// Een korte lijst met de ergste woorden. Geen perfecte filter: meldingen en beheer vangen de rest.
const BLOCKED = [
  "kanker", "tering", "tyfus", "hoer", "neuk", "kut", "lul", "nazi", "hitler", "kkk",
  "fuck", "shit", "bitch", "cunt", "nigger", "nigga", "faggot", "retard", "porn", "porno", "sex", "xxx",
];

function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[0@]/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/\$|5/g, "s");
}

/** Zit er een verboden woord in? Kijkt naar woorden én aan elkaar geschreven namen. */
export function containsBlockedWord(text: string): boolean {
  const p = plain(text);
  const words = p.split(/[^a-z]+/).filter(Boolean);
  const joined = p.replace(/[^a-z]/g, "");
  return BLOCKED.some((w) => words.includes(w) || (w.length >= 4 && joined.includes(w)));
}

/** Links zijn in profielen bijna altijd spam. */
export function containsLink(text: string): boolean {
  return /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|nl|net|org|io|ru|xyz|shop|be|de)\b/i.test(text);
}

export function bioProblem(bio: string): string | null {
  if (bio.length > 300) return "Je tekst mag maximaal 300 tekens zijn.";
  if (containsLink(bio)) return "Links zijn niet toegestaan in je profiel.";
  if (containsBlockedWord(bio)) return "Je tekst bevat een woord dat niet is toegestaan.";
  return null;
}

export interface PublishCheck {
  title: string;
  description: string;
  source_type: string;
  ingredientCount: number;
  stepCount: number;
}

/** Wat ontbreekt er nog voordat een recept openbaar mag? Lege lijst = klaar. */
export function publishProblems(r: PublishCheck): string[] {
  const out: string[] = [];
  if (r.source_type !== "zelf") out.push("Alleen recepten die je zelf hebt geschreven kunnen openbaar. Dit recept komt van een link of TikTok.");
  if (r.title.trim().length < 3) out.push("Geef je recept een naam van minstens 3 tekens.");
  if (r.ingredientCount < 2) out.push("Zet er minstens 2 ingrediënten in.");
  if (r.stepCount < 1) out.push("Zet er minstens 1 stap in.");
  if (containsBlockedWord(`${r.title} ${r.description}`)) out.push("De naam of beschrijving bevat een woord dat niet is toegestaan.");
  return out;
}

export const REPORT_REASONS = [
  { id: "ongepast", label: "Ongepast of beledigend" },
  { id: "spam", label: "Spam of reclame" },
  { id: "auteursrecht", label: "Gekopieerd van iemand anders" },
  { id: "gevaarlijk", label: "Gevaarlijk (bijv. giftig of onveilig)" },
  { id: "privacy", label: "Persoonlijke gegevens van iemand" },
  { id: "anders", label: "Iets anders" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["id"];

export function isReportReason(v: string): v is ReportReason {
  return REPORT_REASONS.some((r) => r.id === v);
}

/** Maakt een foto kleiner (lange kant maximaal `max` pixels), met dezelfde verhouding. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
