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

/** Een lopende of afgelopen timer. pausedLeft: resterende ms zolang hij op pauze staat, anders null. */
export type Timer = {
  id: number;
  label: string;
  total: number;
  endsAt: number;
  done: boolean;
  pausedLeft: number | null;
  /** Bij welk recept de timer hoort, zodat je er vanaf elke pagina naar terug kunt. */
  recipe?: { title: string; href: string };
};

/** Afgelopen timers die langer dan dit geleden klaar waren, ruimen we op bij het laden. */
const KEEP_DONE_MS = 60 * 60 * 1000;

/** Leest timers terug uit opslag. Timers die tijdens het wegzijn afliepen staan op klaar. */
export function restoreTimers(raw: string | null, now: number): Timer[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .filter((t): t is Timer => t && typeof t.id === "number" && typeof t.label === "string" && typeof t.endsAt === "number" && typeof t.total === "number")
      .map((t) => ({ ...t, pausedLeft: typeof t.pausedLeft === "number" ? t.pausedLeft : null, done: !!t.done || (t.pausedLeft == null && t.endsAt <= now) }))
      .filter((t) => !(t.done && now - t.endsAt > KEEP_DONE_MS));
  } catch {
    return [];
  }
}

/** Resterende seconden. */
export function secondsLeft(t: Timer, now: number): number {
  if (t.done) return 0;
  return Math.max(0, (t.pausedLeft ?? t.endsAt - now) / 1000);
}

/** Tekst voor het tabblad: de timer die het eerst afloopt, of "klaar". Null als er niets loopt. */
export function tabTitle(timers: Timer[], now: number): string | null {
  const done = timers.find((t) => t.done);
  if (done) return `Klaar: ${done.label}`;
  const running = timers.filter((t) => t.pausedLeft === null).sort((a, b) => a.endsAt - b.endsAt)[0];
  if (!running) return null;
  return `${formatClock(secondsLeft(running, now))} ${running.label}`;
}
