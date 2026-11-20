import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { RecipeView } from "@/components/RecipeView";
import { SiteFooter } from "@/components/SiteFooter";
import { demoRecipe } from "@/lib/demo";
import { getUserOrNull } from "@/lib/recipes";

export const metadata = { title: "Voorbeeldrecept — Kookboek" };

export default async function DemoPage() {
  const user = await getUserOrNull();
  return (
    <>
      <PublicHeader loggedIn={!!user} />
      <div className="no-print border-b border-border bg-accent/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-medium text-primary">
            <Sparkles className="h-4 w-4" /> Dit is een voorbeeld. Probeer de porties, vinkjes, timers en de kookmodus!
          </p>
          {!user && (
            <Link href="/registreren" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              Maak je eigen kookboek <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
      <RecipeView recipe={demoRecipe} demo />
      <SiteFooter />
    </>
  );
}
