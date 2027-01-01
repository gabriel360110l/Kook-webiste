import type { NextConfig } from "next";
import { beveiligingsKoppen } from "./src/lib/koppen";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: beveiligingsKoppen(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NODE_ENV !== "production") }];
  },
};

export default nextConfig;
