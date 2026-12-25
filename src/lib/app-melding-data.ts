import { unstable_cache } from "next/cache";
import { createClient as createPlainClient } from "@supabase/supabase-js";

export const meldClient = () =>
  createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** Is de database klaar voor "Laat het me weten"? Zo niet, dan laten we het formulier niet zien. Vijf minuten bewaard. */
export const meldenOpen = unstable_cache(
  async (): Promise<boolean> => {
    try {
      const { data, error } = await meldClient().rpc("app_signup_open");
      return !error && data === true;
    } catch {
      return false;
    }
  },
  ["app-melden-open-v1"],
  { revalidate: 300 },
);
