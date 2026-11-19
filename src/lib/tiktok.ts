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
