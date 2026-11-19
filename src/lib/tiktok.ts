/** Controleert of een link een TikTok-video is en geeft de nette link terug. */
export function normalizeTikTokUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase();
    if (!(host === "tiktok.com" || host.endsWith(".tiktok.com"))) return null;
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

/** Haalt het video-id uit een volledige TikTok-link (…/video/1234567890). */
export function tiktokVideoId(url: string): string | null {
  return url.match(/\/video\/(\d{8,25})/)?.[1] ?? null;
}

/** Korte deel-links uit de app (vm.tiktok.com/…, vt.tiktok.com/…, tiktok.com/t/…). */
export function isShortTikTokUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return /^(vm|vt)\.tiktok\.com$/i.test(u.hostname) || /^\/t\//.test(u.pathname);
  } catch {
    return false;
  }
}

/** Volgt de doorverwijzing van een korte link, maar alleen naar tiktok.com. */
export async function resolveTikTokUrl(url: string): Promise<string> {
  let current = url;
  for (let i = 0; i < 4 && isShortTikTokUrl(current); i++) {
    const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(8_000) });
    const location = res.headers.get("location");
    if (!location) break;
    const next = normalizeTikTokUrl(new URL(location, current).toString());
    if (!next) break;
    current = next;
  }
  return current;
}
