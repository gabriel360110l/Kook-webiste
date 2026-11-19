import { NextResponse } from "next/server";
import { normalizeTikTokUrl, resolveTikTokUrl, tiktokVideoId } from "@/lib/tiktok";
import { createClient } from "@/lib/supabase/server";
import { parseIngredientLine } from "@/lib/recipe-parser";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const pasted = typeof body?.url === "string" ? normalizeTikTokUrl(body.url) : null;
  if (!pasted) return NextResponse.json({ error: "Dit is geen TikTok-link." }, { status: 400 });
  // Links uit de TikTok-app zijn kort (vm.tiktok.com/…); die maken we eerst lang, anders werkt de video niet.
  const url = await resolveTikTokUrl(pasted).catch(() => pasted);

  try {
    // Officiële TikTok oEmbed: geeft titel, maker en plaatje.
    const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error("not ok");
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
      html?: string;
    };
    const canonical = data.html?.match(/cite="([^"]+)"/)?.[1] ?? url;
    // TikTok-plaatjes verlopen na een paar dagen. We bewaren een kopie in de eigen opslag.
    const image = data.thumbnail_url ? await keepThumbnail(data.thumbnail_url, tiktokVideoId(canonical)) : "";
    const caption = (data.title ?? "").trim();
    const title = caption.split(/[\n#]/)[0].trim().slice(0, 120) || "TikTok-recept";

    // Soms staat het recept in de beschrijving: regels die met een hoeveelheid beginnen zien we als ingrediënt.
    const lines = caption.split(/\n+/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
    const ingredients = lines.filter((l) => /^\d/.test(l)).map(parseIngredientLine);

    return NextResponse.json({
      recipe: {
        title,
        description: "",
        image_url: image,
        source_type: "tiktok",
        source_url: canonical,
        tiktok_author: data.author_name ?? "",
        notes: caption,
        ingredients,
        steps: [],
      },
    });
  } catch {
    return NextResponse.json({
      recipe: { title: "TikTok-recept", source_type: "tiktok", source_url: url, ingredients: [], steps: [] },
      warning: "We konden de video-info niet ophalen. De link is wel bewaard.",
    });
  }
}

async function keepThumbnail(src: string, videoId: string | null): Promise<string> {
  try {
    const u = new URL(src);
    if (u.protocol !== "https:" || !/(\.|^)(tiktokcdn(-[a-z]+)?\.com|tiktokcdn\.com|ibyteimg\.com|tiktok\.com)$/i.test(u.hostname)) return "";
    const res = await fetch(u, { signal: AbortSignal.timeout(10_000) });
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
