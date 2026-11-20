import { NextResponse } from "next/server";
import { extractTikTokItem, normalizeTikTokUrl, pickSubtitle, resolveTikTokUrl, tiktokVideoId, vttToText, type TikTokItem } from "@/lib/tiktok";
import { parseCaption, cleanCaption } from "@/lib/caption-recipe";
import { createClient } from "@/lib/supabase/server";
import { parseIngredientLine } from "@/lib/recipe-parser";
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
  const body = await request.json().catch(() => null);
  const pasted = typeof body?.url === "string" ? normalizeTikTokUrl(body.url) : null;
  if (!pasted) return NextResponse.json({ error: tr("Dit is geen TikTok-link.") }, { status: 400 });
  // Links uit de TikTok-app zijn kort (vm.tiktok.com/…); die maken we eerst lang.
  const url = await resolveTikTokUrl(pasted).catch(() => pasted);

  // 1. De videopagina zelf: daar staat de volledige beschrijving in.
  const item = await fetchItem(url);
  // 2. Lukt dat niet, dan de officiële oEmbed (geeft soms alleen de maker en het plaatje).
  const oembed = item ? null : await fetchOembed(url);

  const id = item?.id ?? tiktokVideoId(url) ?? oembed?.id ?? null;
  const author = item?.author || oembed?.author || url.match(/\/@([^/?#]+)/)?.[1] || "";
  const canonical = id && author ? `https://www.tiktok.com/@${author}/video/${id}` : url;
  const caption = item?.desc ?? oembed?.title ?? "";
  const cover = item?.cover || oembed?.thumbnail || "";

  if (!item && !oembed) {
    return NextResponse.json({
      recipe: { title: tr("TikTok-recept"), source_type: "tiktok", source_url: canonical, ingredients: [], steps: [] },
      warning: tr("TikTok gaf ons de video-info niet. De link is wel bewaard, vul de rest zelf aan."),
    });
  }

  const parsed = parseCaption(caption);
  // Staat het recept niet in de tekst? Dan helpt wat er in de video gezegd wordt.
  const transcript = parsed.steps.length < 2 && item ? await fetchTranscript(item) : "";

  const notes: string[] = [];
  if (parsed.ingredients.length === 0 && parsed.steps.length === 0 && caption) notes.push(cleanCaption(caption));
  if (transcript) notes.push(`${tr("Wat er in de video gezegd wordt:")}\n${transcript}`);

  const image = cover ? await keepThumbnail(cover, id) : "";
  const raw = {
    title: parsed.title || (item?.authorName ? tr("Recept van {name}", { name: item.authorName }) : tr("TikTok-recept")),
    description: parsed.description,
    image_url: image,
    servings: parsed.servings,
    source_type: "tiktok",
    source_url: canonical,
    tiktok_author: author,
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
  else if (n.ingredients) message = transcript ? tr("Gevonden: {i} ingrediënten. De stappen stonden niet in de beschrijving, maar wat er in de video gezegd wordt staat bij de notities.", { i: n.ingredients }) : tr("Gevonden: {i} ingrediënten. De stappen stonden niet in de beschrijving.", { i: n.ingredients });
  else if (transcript) message = tr("Het recept staat niet in de beschrijving. Wat er in de video gezegd wordt, staat bij de notities. Vul de ingrediënten en stappen aan.");
  else message = tr("Video gevonden, maar het recept staat niet in de beschrijving. Vul de ingrediënten en stappen zelf aan.");

  return NextResponse.json({ recipe, message, found: n, translation: translationNote(t, tr) });
}

async function fetchItem(url: string): Promise<TikTokItem | null> {
  try {
    const res = await fetch(url, { headers: BROWSER_HEADERS, redirect: "follow", signal: AbortSignal.timeout(10_000) });
    if (!res.ok || !normalizeTikTokUrl(res.url || url)) return null;
    const html = (await res.text()).slice(0, 3_000_000);
    return extractTikTokItem(html);
  } catch {
    return null;
  }
}

async function fetchOembed(url: string) {
  try {
    const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return null;
    const d = (await res.json()) as { title?: string; author_unique_id?: string; author_name?: string; thumbnail_url?: string; embed_product_id?: string };
    return { title: d.title ?? "", author: d.author_unique_id ?? "", thumbnail: d.thumbnail_url ?? "", id: d.embed_product_id ?? null };
  } catch {
    return null;
  }
}

function isTikTokCdn(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && /(\.|^)(tiktokcdn(-[a-z]+)?\.com|ibyteimg\.com|tiktok\.com)$/i.test(u.hostname);
  } catch {
    return false;
  }
}

async function fetchTranscript(item: TikTokItem): Promise<string> {
  const sub = pickSubtitle(item.subtitles);
  if (!sub || !isTikTokCdn(sub.url)) return "";
  try {
    const res = await fetch(sub.url, { headers: { "User-Agent": BROWSER_HEADERS["User-Agent"], Referer: "https://www.tiktok.com/" }, signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return "";
    const text = vttToText((await res.text()).slice(0, 300_000));
    return text.length > 6000 ? `${text.slice(0, 6000)}…` : text;
  } catch {
    return "";
  }
}

async function keepThumbnail(src: string, videoId: string | null): Promise<string> {
  try {
    if (!isTikTokCdn(src)) return "";
    const res = await fetch(src, { signal: AbortSignal.timeout(10_000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png|webp)/.test(type)) return "";
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength > 5 * 1024 * 1024) return "";
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return "";
    const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
    const path = `${user.id}/tiktok-${videoId ?? Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("recipe-images").upload(path, bytes, { contentType: type.split(";")[0], upsert: true });
    if (error) return "";
    return supabase.storage.from("recipe-images").getPublicUrl(path).data.publicUrl;
  } catch {
    return "";
  }
}
