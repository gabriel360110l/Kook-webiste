import Link from "next/link";
import { Link2, PenLine, Video } from "lucide-react";
import type { T } from "@/lib/i18n";
import { AddRecipeButton } from "@/components/AddRecipeButton";
import { OntdekTeaser } from "@/components/OntdekTeaser";
import { RecipeGrid } from "@/components/RecipeGrid";
import { getT, titleFor } from "@/lib/i18n-server";
import { getUserOrNull, listFolders, listRecipes } from "@/lib/recipes";

export const generateMetadata = titleFor("Mijn recepten");

function greeting() {
  const h = Number(new Intl.DateTimeFormat("nl-NL", { hour: "numeric", timeZone: "Europe/Amsterdam" }).format(new Date()));
  if (h < 6) return "Goedenacht";
  if (h < 12) return "Goedemorgen";
  if (h < 18) return "Goedemiddag";
  return "Goedenavond";
}

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ favorieten?: string; map?: string }> }) {
  const [user, recipes, folders, params, t] = await Promise.all([getUserOrNull(), listRecipes().catch(() => null), listFolders(), searchParams, getT()]);
  const map = String(params.map ?? "");
  const initialFolder = params.favorieten ? "favorieten" : /^(gemaakt|favorieten)$|^[0-9a-f-]{36}$/i.test(map) ? map : "alle";
  const name = String(user?.user_metadata?.display_name ?? "").split(" ")[0];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground">{t(greeting())}{name ? `, ${name}` : ""}</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Mijn recepten")}</h1>
        </div>
      </div>

      {recipes === null ? (
        <p className="mt-10 rounded-2xl bg-destructive/10 p-5 font-medium text-destructive">
          {t("Je recepten konden niet geladen worden. Ververs de pagina of probeer het later opnieuw.")}
        </p>
      ) : recipes.length === 0 ? (
        <>
          <EmptyState t={t} />
          <OntdekTeaser t={t} />
        </>
      ) : (
        <>
          {/* Nog weinig eigen recepten? Laat zien dat er 100 klaarstaan in Ontdek. */}
          {recipes.length < 20 && <OntdekTeaser t={t} count={3} />}
          <div className="mt-8">
            <RecipeGrid recipes={recipes} folders={folders} initialFolder={initialFolder} />
          </div>
        </>
      )}
      <AddRecipeButton />
    </main>
  );
}

function EmptyState({ t }: { t: T }) {
  return (
    <section className="mt-12 max-w-2xl border-t-2 border-foreground pt-8">
      <h2 className="font-serif text-3xl font-bold sm:text-4xl">{t("Je kookboek is nog leeg.")}</h2>
      <p className="mt-3 text-lg text-muted-foreground">
        {t("Begin met een recept dat je al kent. Plak de link van een receptensite of een TikTok-video, dan halen wij de ingrediënten en stappen op.")}
      </p>
      <form action="/recepten/nieuw" className="mt-8">
        <input type="hidden" name="bron" value="link" />
        <label htmlFor="eerste-link" className="text-sm font-semibold">{t("Link naar een recept")}</label>
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
          <input
            id="eerste-link"
            name="url"
            type="url"
            inputMode="url"
            required
            placeholder="https://www.allerhande.nl/recept/…"
            className="flex-1 rounded-2xl border border-border bg-card px-4 py-3.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          <button className="flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary transition hover:bg-primary-hover">
            <Link2 className="h-4 w-4" aria-hidden="true" /> {t("Recept ophalen")}
          </button>
        </div>
      </form>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <Link href="/recepten/nieuw" className="flex items-center gap-2 font-semibold text-primary hover:underline">
          <PenLine className="h-4 w-4" aria-hidden="true" /> {t("Of schrijf er zelf een")}
        </Link>
        <Link href="/recepten/nieuw?bron=tiktok" className="flex items-center gap-2 font-semibold text-primary hover:underline">
          <Video className="h-4 w-4" aria-hidden="true" /> {t("Bewaar een TikTok-video")}
        </Link>
      </div>
    </section>
  );
}
