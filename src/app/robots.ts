import type { MetadataRoute } from "next";
import { volledig } from "@/lib/vindbaar";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] }, sitemap: volledig("/sitemap.xml") };
}
