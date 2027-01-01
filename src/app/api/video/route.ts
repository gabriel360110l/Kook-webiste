import { NextResponse } from "next/server";
import { extractTikTokItem, normalizeTikTokUrl, pickSubtitle, resolveTikTokUrl, tiktokVideoId, vttToText, type TikTokItem } from "@/lib/tiktok";
import { PLATFORM_NAMES, extractGeneric, extractInstagramEmbed, extractYouTube, instagramCaption, instagramCode, isVideoCdn, videoPlatform, youtubeId, type VideoInfo, type VideoPlatform } from "@/lib/video";
import { safeFetchText, veiligOphalen } from "@/lib/safe-fetch";
import { alleenLeden } from "@/lib/rem-server";
import { fotoSoort } from "@/lib/vertrouwd";
import { parseCaption, cleanCaption } from "@/lib/caption-recipe";
import { createClient } from "@/lib/supabase/server";
import { videoGrens, videosOp } from "@/lib/site-grenzen";
import { cleanTitle, parseIngredientLine } from "@/lib/recipe-parser";
import { toDutch } from "@/lib/translator";
import { translationNote } from "@/lib/translate";
import { getLocale } from "@/lib/i18n-server";
import { makeT } from "@/lib/i18n";

export const runtime = "nodejs";

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "Accept-Language": "nl-NL,nl;q=0.9,en;q=0.8",
  Accept: "text/html,application/xhtml+xml",
};

export async function POST(request: Request) {
  const locale = await getLocale();
  const tr = makeT(locale);
  const stop = await alleenLeden("ophalen");
  if (stop) return stop;
  const body = await request.json().catch(() => null);
  const input = typeof body?.url === "string" ? body.url.trim().slice(0, 2000) : "";
  const platform = videoPlatform(input);
  if (!platform) return NextResponse.json({ error: tr("Dit is geen geldige link.") }, { status: 400 });

  // Op de site bewaar je minder video's dan in de app. Lukt het tellen niet, dan houden we niemand tegen.
  if (platform !== "other") {
    const { data } = await (await createClient()).from("recipes").select("source_url").gte("created_at", videoGrens()).neq("source_url", "");
    if (videosOp((data ?? []).map((r) => r.source_url as string)))
      return NextResponse.json({ error: tr("Je video van deze week is al bewaard."), grens: true }, { status: 403 });
  }

  const v = platform === "tiktok" ? await readTikTok(input) : await readOther(platform, input);
  const name = PLATFORM_NAMES[platform];
  const sourceType = platform === "tiktok" ? "tiktok" : "link";
  const fallbackTitle = platform === "other" ? tr("Recept uit een video") : tr("{platform}-recept", { platform: name });

  if (!v) {
    return NextResponse.json({
      recipe: { title: fallbackTitle, source_type: sourceType, source_url: input, ingredients: [], steps: [] },
      warning: tr("{platform} gaf ons de video-info niet. De link is wel bewaard, vul de rest zelf aan.", { platform: name }),
    });
  }

  const parsed = parseCaption(v.caption);
  const notes: string[] = [];
  if (parsed.ingredients.length === 0 && parsed.steps.length === 0 && v.caption) notes.push(cleanCaption(v.caption));
  if (v.transcript) notes.push(`${tr("Wat er in de video gezegd wordt:")}\n${v.transcript}`);

  const image = v.thumbnail ? await keepThumbnail(v.thumbnail, `${platform}-${/^[\w-]{1,60}$/.test(v.id ?? "") ? v.id : Date.now()}`) : "";
  const raw = {
    title: parsed.title || cleanTitle(v.title) || (v.authorName ? tr("Recept van {name}", { name: v.authorName }) : fallbackTitle),
    description: parsed.description,
    image_url: image,
    servings: parsed.servings,
    source_type: sourceType,
    source_url: v.url,
    tiktok_author: platform === "tiktok" ? v.author : "",
    notes: notes.join("\n\n").slice(0, 10000),
    ingredients: parsed.ingredients.map(parseIngredientLine),
    steps: parsed.steps,
  };
  // Video in een andere taal? Dan vertalen we titel, ingrediënten, stappen en notities.
  const t = locale === "en" ? { recipe: raw, from: null } : await toDutch(raw);
  const recipe = t.recipe;

  const n = { ingredients: recipe.ingredients.length, steps: recipe.steps.length };
  let message: string;
  if (n.ingredients && n.steps) message = tr("Gevonden: {i} ingrediënten en {s} stappen uit de beschrijving. Kijk ze even na.", { i: n.ingredients, s: n.steps });
  else if (n.ingredients) message = v.transcript ? tr("Gevonden: {i} ingrediënten. De stappen stonden niet in de beschrijving, maar wat er in de video gezegd wordt staat bij de notities.", { i: n.ingredients }) : tr("Gevonden: {i} ingrediënten. De stappen stonden niet in de beschrijving.", { i: n.ingredients });
  else if (v.transcript) message = tr("Het recept staat niet in de beschrijving. Wat er in de video gezegd wordt, staat bij de notities. Vul de ingrediënten en stappen aan.");
  else message = tr("Video gevonden, maar het recept staat niet in de beschrijving. Vul de ingrediënten en stappen zelf aan.");

  return NextResponse.json({ recipe, message, found: n, platform, translation: translationNote(t, tr) });
}

interface ReadVideo {
  id: string | null;
  url: string;
  title: string;
  caption: string;
  author: string;
  authorName: string;
  thumbnail: string;
  transcript: string;
}

async function readTikTok(input: string): Promise<ReadVideo | null> {
  const pasted = normalizeTikTokUrl(input);
  if (!pasted) return null;
  // Links uit de TikTok-app zijn kort (vm.tiktok.com/…); die maken we eerst lang.
  const url = await resolveTikTokUrl(pasted).catch(() => pasted);
  // 1. De videopagina zelf: daar staat de volledige beschrijving in.
  const item = await fetchItem(url);
  // 2. Lukt dat niet, dan de officiële oEmbed (geeft soms alleen de maker en het plaatje).
  const oembed = item ? null : await fetchOembed(url);
  if (!item && !oembed) return null;

  const id = item?.id ?? tiktokVideoId(url) ?? oembed?.id ?? null;
  const author = item?.author || oembed?.author || url.match(/\/@([^/?#]+)/)?.[1] || "";
  const caption = item?.desc ?? oembed?.title ?? "";
  // Staat het recept niet in de tekst? Dan helpt wat er in de video gezegd wordt (ondertiteling).
  const transcript = parseCaption(caption).steps.length < 2 && item ? await fetchTranscript(item) : "";
  return {
    id,
    url: id && author ? `https://www.tiktok.com/@${author}/video/${id}` : url,
    title: "",
    caption,
    author,
    authorName: item?.authorName ?? "",
    thumbnail: item?.cover || oembed?.thumbnail || "",
    transcript,
  };
}

/** YouTube, Instagram, Facebook, Pinterest en andere sites: we lezen de beschrijving van de pagina. */
async function readOther(platform: VideoPlatform, url: string): Promise<ReadVideo | null> {
  let info: VideoInfo | null = null;
  let id: string | null = null;
  if (platform === "youtube") {
    id = youtubeId(url);
    const html = await page(id ? `https://www.youtube.com/watch?v=${id}` : url, BROWSER_HEADERS);
    info = html ? extractYouTube(html, id) : null;
  } else if (platform === "instagram") {
    id = instagramCode(url);
    // De embed-pagina geeft vaak de hele beschrijving, ook zonder in te loggen.
    const embed = id ? await page(`https://www.instagram.com/p/${id}/embed/captioned/`, BROWSER_HEADERS) : "";
    info = embed ? extractInstagramEmbed(embed) : null;
    if (!info?.caption) {
      const html = await page(url, { "User-Agent": "facebookexternalhit/1.1", "Accept-Language": BROWSER_HEADERS["Accept-Language"] });
      const g = html ? extractGeneric(html) : null;
      if (g) {
        const c = instagramCaption(g.caption);
        info = { ...g, title: "", caption: c.caption, author: c.author || info?.author || "", thumbnail: g.thumbnail || info?.thumbnail || "" };
      }
    }
  } else {
    const html = await page(url);
    info = html ? extractGeneric(html) : null;
  }
  if (!info) return null;
  return { id, url, title: info.title, caption: info.caption, author: info.author, authorName: info.author, thumbnail: info.thumbnail, transcript: "" };
}

/** Haalt een pagina op. Zonder vaste headers gaat het via de veilige ophaler (geen interne adressen). */
async function page(url: string, headers?: Record<string, string>): Promise<string> {
  try {
    if (!headers) return (await safeFetchText(url)).text;
    const res = await veiligOphalen(url, { headers, redirect: "follow", signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return "";
    return (await res.text()).slice(0, 3_000_000);
  } catch {
    return "";
  }
}

async function fetchItem(url: string): Promise<TikTokItem | null> {
  try {
    const res = await veiligOphalen(url, { headers: BROWSER_HEADERS, redirect: "follow", signal: AbortSignal.timeout(10_000) });
    if (!res.ok || !normalizeTikTokUrl(res.url || url)) return null;
    const html = (await res.text()).slice(0, 3_000_000);
    return extractTikTokItem(html);
  } catch {
    return null;
  }
}

async function fetchOembed(url: string) {
  try {
    const res = await veiligOphalen(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return null;
    const d = (await res.json()) as { title?: string; author_unique_id?: string; author_name?: string; thumbnail_url?: string; embed_product_id?: string };
    return { title: d.title ?? "", author: d.author_unique_id ?? "", thumbnail: d.thumbnail_url ?? "", id: d.embed_product_id ?? null };
  } catch {
    return null;
  }
}

async function fetchTranscript(item: TikTokItem): Promise<string> {
  const sub = pickSubtitle(item.subtitles);
  if (!sub || !isVideoCdn(sub.url)) return "";
  try {
    const res = await veiligOphalen(sub.url, { headers: { "User-Agent": BROWSER_HEADERS["User-Agent"], Referer: "https://www.tiktok.com/" }, signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return "";
    const text = vttToText((await res.text()).slice(0, 300_000));
    return text.length > 6000 ? `${text.slice(0, 6000)}…` : text;
  } catch {
    return "";
  }
}

async function keepThumbnail(src: string, name: string): Promise<string> {
  try {
    if (!isVideoCdn(src)) return "";
    const res = await veiligOphalen(src, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return "";
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength > 5 * 1024 * 1024) return "";
    const type = fotoSoort(new Uint8Array(bytes));
    if (!type) return "";
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return "";
    const ext = type.split("/")[1].replace("jpeg", "jpg");
    const path = `${user.id}/${name}.${ext}`;
    const { error } = await supabase.storage.from("recipe-images").upload(path, bytes, { contentType: type, upsert: true });
    if (error) return "";
    return supabase.storage.from("recipe-images").getPublicUrl(path).data.publicUrl;
  } catch {
    return "";
  }
}
