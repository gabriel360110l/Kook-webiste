import { createClient } from "@/lib/supabase/server";
import { addDays, isDay, mondayOf, todayNL } from "@/lib/week";
import { WeekClient, type PlanEntry, type PickRecipe } from "./WeekClient";

export const metadata = { title: "Weekmenu — Kookboek" };

export default async function WeekPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { week } = await searchParams;
  const today = todayNL();
  const monday = mondayOf(isDay(week) ? week : today);
  const supabase = await createClient();
  const [plan, recipes] = await Promise.all([
    supabase
      .from("meal_plan")
      .select("id, day, servings, recipes(id, title, image_url, category, servings, prep_minutes, cook_minutes)")
      .gte("day", monday)
      .lte("day", addDays(monday, 6))
      .order("created_at"),
    supabase.from("recipes").select("id, title, image_url, category, servings, prep_minutes, cook_minutes, favorite").order("title"),
  ]);
  const missingTable = !!plan.error;
  const entries: PlanEntry[] = (plan.data ?? [])
    .filter((p) => p.recipes)
    .map((p) => ({ id: p.id, day: p.day, servings: p.servings, recipe: p.recipes as unknown as PickRecipe }));
  return <WeekClient key={monday} monday={monday} today={today} initial={entries} recipes={(recipes.data ?? []) as PickRecipe[]} missingTable={missingTable} />;
}
