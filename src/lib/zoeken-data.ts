import { unstable_cache } from "next/cache";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { openbareFoto } from "./vertrouwd";
import { ONTDEK } from "./ontdek";
import { buildIndex, dishGroups, type RawIndex, type SearchGroup } from "./zoeken";

/**
 * Alles wat in Zoeken staat, per gerecht gegroepeerd. Vijf minuten bewaard, zodat niet
 * elke bezoeker de database belast. Zonder inlog-cookies: het is toch openbaar.
 */
export const getDishGroups = unstable_cache(
  async (): Promise<SearchGroup[]> => {
    let raw: RawIndex = { recipes: [], links: [] };
    try {
      const supabase = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabase.rpc("list_public_index");
      // Database-update nog niet gedaan? Dan alleen de Ontdek-recepten.
      if (!error && data) {
        raw = data as RawIndex;
        raw.recipes = raw.recipes.map((r) => ({ ...r, image_url: openbareFoto(r.image_url) }));
      }
    } catch {
      /* geen database: alleen Ontdek */
    }
    return dishGroups(buildIndex(raw, ONTDEK));
  },
  ["zoek-index-v2"],
  { revalidate: 300, tags: ["zoek-index"] },
);
