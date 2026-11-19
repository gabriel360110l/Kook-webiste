import Link from "next/link";
import { Link2, PenLine, Refrigerator, Video } from "lucide-react";
import { AddRecipeButton } from "@/components/AddRecipeButton";
import { RecipeGrid } from "@/components/RecipeGrid";
import { getUserOrNull, listRecipes } from "@/lib/recipes";

export const metadata = { title: "Mijn recepten — Kookboek" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("nl-NL", { hour: "numeric", timeZone: "Europe/Amsterdam" }).format(new Date()));
  if (h < 6) return "Goedenacht";
  if (h < 12) return "Goedemorgen";
  if (h < 18) return "Goedemiddag";
  return "Goedenavond";
}

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ favorieten?: string }> }) {
  const [user, recipes, params] = await Promise.all([getUserOrNull(), listRecipes().catch(() => null), searchParams]);
  const name = String(user?.user_metadata?.display_name ?? "").split(" ")[0];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-secondary">{greeting()}{name ? `, ${name}` : ""}</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Mijn recepten</h1>
        </div>
        {recipes && recipes.length > 0 && (
          <Link href="/recepten/in-huis" className="group inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md">
            <Refrigerator className="h-4 w-4 text-accent transition-transform group-hover:-rotate-6" /> Wat kan ik maken?
          </Link>
        )}
      </div>

      {recipes === null ? (
        <p className="mt-10 rounded-2xl bg-destructive/10 p-5 font-medium text-destructive">
          Je recepten konden niet geladen worden. Ververs de pagina of probeer het later opnieuw.
        </p>
      ) : recipes.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-8">
          <RecipeGrid recipes={recipes} initialFilter={params.favorieten ? "favorieten" : "alles"} />
        </div>
      )}
      <AddRecipeButton />
    </main>
  );
}

function EmptyState() {
  const items = [
    { href: "/recepten/nieuw", icon: PenLine, title: "Zelf schrijven", text: "Je eigen favoriet of dat van je oma.", tone: "bg-primary/10 text-primary" },
    { href: "/recepten/nieuw?bron=link", icon: Link2, title: "Plak een link", text: "Wij halen het recept voor je op.", tone: "bg-secondary/10 text-secondary" },
    { href: "/recepten/nieuw?bron=tiktok", icon: Video, title: "TikTok-video", text: "Bewaar de video bij je recept.", tone: "bg-accent/10 text-accent" },
  ];
  return (
    <section className="mt-10 rounded-[32px] border-2 border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <svg viewBox="0 0 120 80" className="mx-auto h-24 w-36 text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M20 40h80a40 30 0 0 1-80 0Z" fill="var(--muted)" />
        <path d="M10 40h100" />
        <path d="M48 28c0-8 6-8 6-16M60 26c0-8 6-8 6-16M72 28c0-8 6-8 6-16" className="text-secondary" stroke="currentColor" opacity="0.6" />
      </svg>
      <h2 className="mt-4 font-serif text-3xl font-semibold">Je kookboek is nog leeg</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">Voeg je eerste recept toe. Kies hoe je wilt beginnen:</p>
      <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="group rounded-2xl border border-border bg-card p-5 text-left transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${i.tone} transition-transform group-hover:scale-110`}><i.icon className="h-5 w-5" /></span>
            <p className="mt-4 font-semibold">{i.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{i.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
