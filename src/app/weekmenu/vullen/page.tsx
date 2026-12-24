import { ONTDEK_GERECHTEN } from "@/lib/budget";
import { maakGerecht } from "@/lib/budget/gerecht";
import { WINKELS } from "@/lib/budget/types";
import { totalMinutes } from "@/lib/format";
import { getT, paginaInfo } from "@/lib/i18n-server";
import { getUserOrNull } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";
import type { Ingredient } from "@/lib/types";
import { isDay, mondayOf, todayNL } from "@/lib/week";
import { VulClient } from "./VulClient";

export async function generateMetadata() {
  const t = await getT();
  return paginaInfo({
    titel: t("Vul mijn week: weekmenu binnen je budget — Kookboek"),
    tekst: t("Kies je winkel, hoeveel mensen er eten en je budget. Je krijgt een weekmenu en een boodschappenlijst met prijzen. Gratis en zonder account."),
    pad: "/weekmenu/vullen",
  });
}

type Rij = {
  id: string;
  title: string;
  image_url: string;
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  favorite: boolean;
  ingredients: (Ingredient & { position: number })[];
  steps: { text: string }[];
};

export default async function VulPage({ searchParams }: { searchParams: Promise<{ week?: string; winkel?: string }> }) {
  const [{ week, winkel }, user] = await Promise.all([searchParams, getUserOrNull()]);
  const today = todayNL();
  const supabase = await createClient();
  const { data } = user
    ? await supabase
        .from("recipes")
        .select("id, title, image_url, servings, prep_minutes, cook_minutes, favorite, ingredients(quantity, unit, name, position), steps(text)")
        .neq("category", "bakken")
        .limit(500)
    : { data: [] };

  // Alleen eigen recepten waarvan we elk ingrediënt kennen; anders klopt de prijs niet.
  const rijen = (data ?? []) as unknown as Rij[];
  const eigen = rijen.flatMap((r) => {
    const g = maakGerecht({
      id: `eigen:${r.id}`,
      titel: r.title,
      foto: r.image_url,
      minuten: totalMinutes(r.prep_minutes, r.cook_minutes),
      porties: r.servings,
      favoriet: r.favorite,
      ingredienten: r.ingredients.map((i) => ({ ...i, quantity: i.quantity === null ? null : Number(i.quantity) })),
      stappen: r.steps.map((s) => s.text),
    });
    return g ? [g] : [];
  });
  // Een bewaard Ontdek-recept niet twee keer aanbieden.
  const ontdekId = new Map(ONTDEK_GERECHTEN.map((g) => [g.titel.toLowerCase(), g.id]));
  const metOud = eigen.map((g) => ({ ...g, ook: ontdekId.get(g.titel.toLowerCase()) }));
  const dubbel = new Set(metOud.map((g) => g.ook));
  const gerechten = [...metOud, ...ONTDEK_GERECHTEN.filter((g) => !dubbel.has(g.id))];

  return (
    <VulClient
      gerechten={gerechten}
      today={today}
      gevraagd={isDay(week) ? mondayOf(week) : null}
      winkel={WINKELS.find((w) => w.id === winkel)?.id ?? null}
      gast={!user}
    />
  );
}
