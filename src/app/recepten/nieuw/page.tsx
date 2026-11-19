import { RecipeForm } from "@/components/RecipeForm";

export const metadata = { title: "Nieuw recept — Kookboek" };

export default async function NewRecipePage({ searchParams }: { searchParams: Promise<{ bron?: string }> }) {
  const { bron } = await searchParams;
  const mode = bron === "link" ? "link" : bron === "tiktok" ? "tiktok" : "zelf";
  return <RecipeForm key={mode} mode={mode} />;
}
