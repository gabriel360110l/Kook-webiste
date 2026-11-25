import { decodeEntities } from "./recipe-parser";

/** Waar een video-link vandaan komt. Voor "other" proberen we de algemene pagina-info. */
export type VideoPlatform = "tiktok" | "youtube" | "instagram" | "facebook" | "pinterest" | "other";

export const PLATFORM_NAMES: Record<VideoPlatform, string> = {
  tiktok: "TikTok",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  pinterest: "Pinterest",
  other: "video",
};

const HOSTS: [VideoPlatform, RegExp][] = [
  ["tiktok", /(^|\.)tiktok\.com$/],
  ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["instagram", /(^|\.)(instagram\.com|instagr\.am)$/],
  ["facebook", /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/],
  ["pinterest", /(^|\.)(pinterest\.[a-z.]+|pin\.it)$/],
];

/** Herkent het platform van een link. Geeft null als het geen geldige http(s)-link is. */
export function videoPlatform(raw: string): VideoPlatform | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.toLowerCase();
    return HOSTS.find(([, re]) => re.test(host))?.[0] ?? "other";
  } catch {
    return null;
  }
}

/** Het id van een YouTube-video, ook bij Shorts en youtu.be-links. */
export function youtubeId(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (/youtu\.be$/i.test(u.hostname)) {
      const short = u.pathname.slice(1).split("/")[0];
      return /^[\w-]{6,20}$/.test(short) ? short : null;
    }
    const id = /youtu\.be$/i.test(u.hostname) ? "" : u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1] ?? "";
    return /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** De code van een Instagram-post of -reel (instagram.com/reel/ABC123/). */
export function instagramCode(raw: string): string | null {
  try {
    return new URL(raw).pathname.match(/\/(?:p|reel|reels|tv)\/([\w-]{5,40})/)?.[1] ?? null;
  } catch {
    return null;
  }
}

export interface VideoInfo {
  title: string;
  caption: string;
  author: string;
  thumbnail: string;
}

/** Leest og:/twitter:-meta-tags uit HTML. */
export function extractMeta(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const key = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const content = tag.match(/\bcontent\s*=\s*"([^"]*)"/i)?.[1] ?? tag.match(/\bcontent\s*=\s*'([^']*)'/i)?.[1];
    if (key && content !== undefined && !(key in out)) out[key] = decodeEntities(content).trim();
  }
  return out;
}

function jsonString(html: string, key: string): string {
  const m = html.match(new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`));
  if (!m) return "";
  try {
    return JSON.parse(`"${m[1]}"`) as string;
  } catch {
    return "";
  }
}

/** YouTube-pagina: de volledige beschrijving staat in "shortDescription". */
export function extractYouTube(html: string, id: string | null): VideoInfo | null {
  const meta = extractMeta(html);
  const caption = jsonString(html, "shortDescription") || meta["og:description"] || "";
  const title = meta["og:title"] || jsonString(html, "title");
  if (!title && !caption) return null;
  return {
    title,
    caption,
    author: jsonString(html, "author") || jsonString(html, "ownerChannelName"),
    thumbnail: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : meta["og:image"] ?? "",
  };
}

/**
 * Instagram zet de tekst in og:description, met eerst likes en de maker ervoor:
 * `1.234 likes, 56 comments - kok op 1 maart 2024: "Pasta met ..."`. Dat stuk halen we eraf.
 */
export function instagramCaption(desc: string): { caption: string; author: string } {
  const m = desc.match(/^[\s\S]*?-\s*([\w.]+)\s+(?:on|op|am|le|el|il)\s+[^:]{3,40}:\s*["“]?([\s\S]*?)["”]?\.?\s*$/);
  if (m) return { author: m[1], caption: m[2].trim() };
  return { author: "", caption: desc.trim() };
}

/** De "embed/captioned"-pagina van Instagram heeft de beschrijving in een Caption-blok. */
export function extractInstagramEmbed(html: string): VideoInfo | null {
  const block = html.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/)?.[1];
  const author = html.match(/class="(?:CaptionUsername|UsernameText)"[^>]*>([^<]+)</)?.[1]?.trim() ?? "";
  const thumb = html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/)?.[1] ?? "";
  if (!block) return null;
  const text = decodeEntities(
    block
      .replace(/<a class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  return { title: "", caption: text, author, thumbnail: decodeEntities(thumb) };
}

/** Algemene pagina (Facebook, Pinterest, andere sites): alleen wat in de meta-tags staat. */
export function extractGeneric(html: string): VideoInfo | null {
  const meta = extractMeta(html);
  const title = meta["og:title"] || meta["twitter:title"] || "";
  const caption = meta["og:description"] || meta["twitter:description"] || meta["description"] || "";
  if (!title && !caption) return null;
  return { title, caption, author: "", thumbnail: meta["og:image"] || meta["twitter:image"] || "" };
}

/** Plaatjes bewaren we alleen van de bekende servers van de videoplatforms. */
export function isVideoCdn(raw: string): boolean {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      /(\.|^)(tiktokcdn(-[a-z]+)?\.com|ibyteimg\.com|tiktok\.com|ytimg\.com|cdninstagram\.com|fbcdn\.net|pinimg\.com)$/i.test(u.hostname)
    );
  } catch {
    return false;
  }
}
