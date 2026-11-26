import { titleFor } from "@/lib/i18n-server";
import { RecipeForm } from "@/components/RecipeForm";
import { videoPlatform } from "@/lib/video";

export const generateMetadata = titleFor("Nieuw recept");

export default async function NewRecipePage({ searchParams }: { searchParams: Promise<{ bron?: string; url?: string }> }) {
  const { bron, url } = await searchParams;
  const link = typeof url === "string" && /^https?:\/\//i.test(url.trim()) ? url.trim().slice(0, 2000) : undefined;
  // Een video-link (TikTok, Instagram, YouTube…) gaat altijd via de video-route, ook via "Plak een link".
  const platform = link ? videoPlatform(link) : null;
  const isVideo = !!platform && platform !== "other";
  const mode = bron === "tiktok" || bron === "video" || isVideo ? "tiktok" : bron === "link" || link ? "link" : "zelf";
  return <RecipeForm key={`${mode}-${link ?? ""}`} mode={mode} initialUrl={link} />;
}
