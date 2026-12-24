import type { MetadataRoute } from "next";
import { ONTDEK } from "@/lib/ontdek";
import { listPublicRecipes } from "@/lib/openbaar-data";
import { OPENBARE_PADEN, volledig } from "@/lib/vindbaar";

/** De lijst met pagina's voor zoekmachines. Wie in Account "niet gevonden worden" kiest, staat er niet in. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const gedeeld = (await listPublicRecipes(60).catch(() => [])).filter((r) => !r.author_noindex);
  return [
    ...OPENBARE_PADEN.map((pad) => ({ url: volledig(pad) })),
    ...ONTDEK.map((r) => ({ url: volledig(`/recepten/ontdek/${r.slug}`), images: r.photo ? [volledig(r.photo.src)] : undefined })),
    ...gedeeld.map((r) => ({ url: volledig(`/recept/${r.id}`), lastModified: r.published_at })),
  ];
}
