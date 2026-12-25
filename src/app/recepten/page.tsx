import Link from "next/link";
import { ArrowRight, Link2, PenLine, Video } from "lucide-react";
import type { T } from "@/lib/i18n";
import { AppTip } from "@/components/AppTip";
import { Bietje } from "@/components/bietje/Bietje";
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
      <p className="text-lg text-muted-foreground">{t(greeting())}{name ? `, ${name}` : ""}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">{t("Mijn recepten")}</h1>
        <AddRecipeButton />
      </div>
      <Link href="/weekmenu/vullen" className="mt-5 flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-panel px-4 py-3 text-on-panel transition hover:brightness-110 sm:px-6">
        <span className="font-serif text-xl font-bold leading-tight sm:text-2xl">{t("Wat eten we deze week?")}</span>
        <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-tag px-3 font-bold text-on-tag"><span className="max-sm:sr-only">{t("Vul mijn week")}</span> <ArrowRight className="h-5 w-5" aria-hidden="true" /></span>
      </Link>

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
          <div className="mt-6">
            <RecipeGrid recipes={recipes} folders={folders} initialFolder={initialFolder} />
          </div>
          {/* Nog weinig eigen recepten? Laat zien wat er klaarstaat in Ontdek. */}
          {recipes.length < 20 && <OntdekTeaser t={t} count={3} />}
        </>
      )}
      <AppTip className="mt-14 max-w-3xl" titel={t("Je recepten staan ook in de app")} tekst={t("Log daar in met hetzelfde account, dan vind je ze allemaal terug.")} />
    </main>
  );
}

function EmptyState({ t }: { t: T }) {
  return (
    <section className="mt-10 max-w-2xl">
      <div className="mb-3 w-36"><Bietje houding="slaap" /></div>
      <h2 className="font-serif text-3xl font-bold sm:text-4xl">{t("Je kookboek is nog leeg.")}</h2>
      <p className="mt-3 text-lg text-muted-foreground">
        {t("Begin met een recept dat je al kent. Plak de link van een receptensite of een TikTok-video, dan halen wij de ingrediënten en stappen op.")}
      </p>
      <form action="/recepten/nieuw" className="mt-8">
        <input type="hidden" name="bron" value="link" />
        <label htmlFor="eerste-link" className="text-[17px] font-semibold">{t("Link naar een recept")}</label>
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
          <input
            id="eerste-link"
            name="url"
            type="url"
            inputMode="url"
            required
            placeholder="https://www.allerhande.nl/recept/…"
            className="min-h-14 min-w-0 flex-1 rounded-xl border border-muted-foreground/60 bg-card px-4 text-lg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          <button className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-lg font-bold text-on-primary transition hover:bg-primary-hover">
            <Link2 className="h-5 w-5" aria-hidden="true" /> {t("Recept ophalen")}
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap gap-x-6 text-[17px]">
        <Link href="/recepten/nieuw" className="flex min-h-12 items-center gap-2 font-semibold text-primary underline underline-offset-4">
          <PenLine className="h-5 w-5" aria-hidden="true" /> {t("Of schrijf er zelf een")}
        </Link>
        <Link href="/recepten/nieuw?bron=tiktok" className="flex min-h-12 items-center gap-2 font-semibold text-primary underline underline-offset-4">
          <Video className="h-5 w-5" aria-hidden="true" /> {t("Bewaar een TikTok-video")}
        </Link>
      </div>
    </section>
  );
}
