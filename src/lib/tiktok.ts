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

export interface TikTokItem {
  id: string;
  desc: string;
  author: string; // @-naam, bijv. "lennaomrani"
  authorName: string; // weergavenaam
  cover: string;
  subtitles: { lang: string; url: string; source: string }[];
}

/** Leest de video-gegevens uit de HTML van een TikTok-videopagina. */
export function extractTikTokItem(html: string): TikTokItem | null {
  const scripts = ["__UNIVERSAL_DATA_FOR_REHYDRATION__", "SIGI_STATE"];
  for (const id of scripts) {
    const m = html.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`));
    if (!m) continue;
    try {
      const data = JSON.parse(m[1]);
      // nieuwe vorm
      let item = data?.__DEFAULT_SCOPE__?.["webapp.video-detail"]?.itemInfo?.itemStruct;
      // oude vorm (SIGI_STATE)
      if (!item && data?.ItemModule) item = Object.values(data.ItemModule)[0];
      if (!item?.id) continue;
      const author = typeof item.author === "string" ? item.author : item.author?.uniqueId ?? "";
      const authorName = typeof item.author === "object" ? item.author?.nickname ?? "" : item.nickname ?? "";
      const subs = Array.isArray(item.video?.subtitleInfos) ? item.video.subtitleInfos : [];
      return {
        id: String(item.id),
        desc: String(item.desc ?? ""),
        author: String(author),
        authorName: String(authorName),
        cover: String(item.video?.cover ?? item.video?.originCover ?? ""),
        subtitles: subs
          .filter((s: { Url?: string; Format?: string }) => s?.Url && (!s.Format || s.Format === "webvtt"))
          .map((s: { LanguageCodeName?: string; Url: string; Source?: string }) => ({ lang: String(s.LanguageCodeName ?? ""), url: String(s.Url), source: String(s.Source ?? "") })),
      };
    } catch {
      // kapotte JSON: probeer de volgende
    }
  }
  return null;
}

/** Kiest de ondertitels die het best passen: Nederlands, dan Engels, dan wat er is. */
export function pickSubtitle(subs: TikTokItem["subtitles"]): TikTokItem["subtitles"][number] | null {
  return subs.find((s) => /^nl|^nld/i.test(s.lang)) ?? subs.find((s) => /^en|^eng/i.test(s.lang)) ?? subs[0] ?? null;
}

/** Zet WebVTT-ondertitels om naar gewone lopende tekst. */
export function vttToText(vtt: string): string {
  const lines = vtt
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "WEBVTT" && !/^\d+$/.test(l) && !l.includes("-->") && !/^(NOTE|STYLE|REGION)\b/.test(l))
    .map((l) => l.replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const l of lines) if (out[out.length - 1] !== l) out.push(l);
  return out.join(" ").replace(/\s+/g, " ").trim();
}
