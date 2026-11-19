/** Vindt tijden in een stap, zoals "10 minuten", "1 uur", "30-35 min". Geeft seconden + de gevonden tekst. */
export function findDurations(text: string): { seconds: number; label: string }[] {
  const out: { seconds: number; label: string }[] = [];
  const re = /(\d+(?:[.,]\d+)?)(?:\s*(?:-|tot|à|a)\s*(\d+(?:[.,]\d+)?))?\s*(uur|uren|u\b|hours?|hrs?|minuten|minuut|min\b|mins?|minutes?|seconden|sec\b|seconds?)/gi;
  for (const m of text.matchAll(re)) {
    const n = Number((m[2] ?? m[1]).replace(",", "."));
    const unit = m[3].toLowerCase();
    const factor = /^(uur|uren|u|hour|hours|hr|hrs)$/.test(unit) ? 3600 : /^(sec|seconden|second|seconds)$/.test(unit) ? 1 : 60;
    const seconds = Math.round(n * factor);
    if (seconds > 0 && seconds <= 24 * 3600) out.push({ seconds, label: m[0] });
  }
  return out;
}

export function formatClock(total: number): string {
  const s = Math.max(0, Math.round(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}
