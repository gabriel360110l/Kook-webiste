import { titleFor } from "@/lib/i18n-server";
import { RecipeForm } from "@/components/RecipeForm";

export const generateMetadata = titleFor("Nieuw recept");

export default async function NewRecipePage({ searchParams }: { searchParams: Promise<{ bron?: string; url?: string }> }) {
  const { bron, url } = await searchParams;
  const link = typeof url === "string" && /^https?:\/\//i.test(url.trim()) ? url.trim().slice(0, 2000) : undefined;
  // Een TikTok-link gaat altijd via de TikTok-route, ook als hij via "Plak een link" binnenkomt.
  const isTikTok = !!link && /(^|\.)tiktok\.com\//i.test(link.replace(/^https?:\/\//i, ""));
  const mode = bron === "tiktok" || isTikTok ? "tiktok" : bron === "link" || link ? "link" : "zelf";
  return <RecipeForm key={`${mode}-${link ?? ""}`} mode={mode} initialUrl={link} />;
}
