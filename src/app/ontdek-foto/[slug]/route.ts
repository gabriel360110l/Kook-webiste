import { FOTOS } from "@/lib/ontdek/fotos";

export const runtime = "nodejs";

const UA = "KookboekFotos/1.0 (https://kook-webiste-49kq.vercel.app; receptensite)";

/**
 * Geeft de foto van een Ontdek-recept. Onze server haalt hem één keer op bij Wikimedia Commons;
 * daarna bewaart Vercel hem een jaar. Zo ziet Wikimedia nooit wie er kijkt.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = Object.hasOwn(FOTOS, slug) ? FOTOS[slug] : undefined;
  if (!f) return new Response("Niet gevonden", { status: 404 });
  try {
    const get = () =>
      fetch(`https://upload.wikimedia.org/wikipedia/commons/${f.path}`, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(10_000),
        next: { revalidate: 60 * 60 * 24 * 30 },
      });
    let res = await get();
    // Te veel tegelijk gevraagd? Even wachten en één keer opnieuw.
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1500));
      res = await get();
    }
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png|webp|gif)/.test(type)) return new Response("Foto niet beschikbaar", { status: 502, headers: { "Cache-Control": "no-store" } });
    // Kleiner maken (max 800 pixels breed, webp): sneller op je telefoon.
    const original = Buffer.from(await res.arrayBuffer());
    const small = await shrink(original);
    if (!small && original.byteLength > 4_000_000) return new Response("Foto te groot", { status: 502, headers: { "Cache-Control": "no-store" } });
    return new Response(new Uint8Array(small ?? original), {
      headers: {
        "Content-Type": small ? "image/webp" : type,
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response("Foto niet beschikbaar", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}

async function shrink(input: Buffer): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(input).rotate().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
  } catch {
    return null;
  }
}
