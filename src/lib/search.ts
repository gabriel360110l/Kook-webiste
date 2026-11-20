/** Maakt tekst vergelijkbaar: kleine letters en zonder accenten ("Crème brûlée" wordt "creme brulee"). */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** True als alle zoekwoorden ergens in de tekst staan, in elke volgorde. */
export function matchesSearch(haystack: string, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const h = fold(haystack);
  return words.every((w) => h.includes(w));
}
