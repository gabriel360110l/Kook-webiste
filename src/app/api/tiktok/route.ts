import { NextResponse } from "next/server";
import { normalizeTikTokUrl } from "@/lib/tiktok";
import { parseIngredientLine } from "@/lib/recipe-parser";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? normalizeTikTokUrl(body.url) : null;
  if (!url) return NextResponse.json({ error: "Dit is geen TikTok-link." }, { status: 400 });

  try {
    // Officiële TikTok oEmbed: geeft titel, maker en plaatje. Volgt korte links (vm.tiktok.com) zelf.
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
    const caption = (data.title ?? "").trim();
    const title = caption.split(/[\n#]/)[0].trim().slice(0, 120) || "TikTok-recept";

    // Soms staat het recept in de beschrijving: regels die met een hoeveelheid beginnen zien we als ingrediënt.
    const lines = caption.split(/\n+/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
    const ingredients = lines.filter((l) => /^\d/.test(l)).map(parseIngredientLine);

    return NextResponse.json({
      recipe: {
        title,
        description: "",
        image_url: data.thumbnail_url ?? "",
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
