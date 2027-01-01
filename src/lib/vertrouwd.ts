// Wat andere mensen invullen, vertrouwen we niet zomaar.

/** Alleen een gewone weblink, anders leeg. Houdt javascript: en data: tegen. */
export const webLink = (url: unknown): string => (typeof url === "string" && /^https?:\/\//i.test(url) ? url : "");

/**
 * De foto bij een openbaar recept. Alleen uit onze eigen opslag of van Ontdek: bij een foto van een andere
 * website zou de maker kunnen bijhouden wie er kijkt, of de foto later stiekem omwisselen.
 */
export function openbareFoto(url: unknown, supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL): string {
  if (typeof url !== "string") return "";
  const ontdek = url.match(/^(?:https?:\/\/[^/?#]+)?(\/ontdek-foto\/[a-z0-9-]+)$/i);
  if (ontdek) return ontdek[1];
  if (!supabaseUrl) return "";
  const opslag = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/recipe-images/`;
  return url.startsWith(opslag) && !url.includes("..") ? url : "";
}

/** Kijkt naar de eerste bytes: is dit echt een foto? De naam en het opgegeven type kun je verzinnen. */
export function fotoSoort(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  const begint = (rij: number[], vanaf = 0) => rij.every((b, i) => bytes[vanaf + i] === b);
  if (begint([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (begint([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (begint([0x52, 0x49, 0x46, 0x46]) && begint([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}
