import { titleFor } from "@/lib/i18n-server";
import { createClient } from "@/lib/supabase/server";
import { toolsFor } from "@/lib/keukenspullen";
import { ToolsClient } from "./ToolsClient";

export const generateMetadata = titleFor("Keukenspullen");

export default async function KeukenspullenPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let recipes: { id: string; title: string; steps: string[] }[] = [];
  if (user) {
    // Alleen je eigen recepten (openbare recepten van anderen tellen niet mee).
    const { data } = await supabase.from("recipes").select("id, title, steps(text)").eq("user_id", user.id);
    recipes = ((data ?? []) as { id: string; title: string; steps: { text: string }[] }[]).map((r) => ({ id: r.id, title: r.title, steps: r.steps.map((s) => s.text) }));
  }
  const needs = toolsFor(recipes).map((n) => ({ id: n.tool.id, name: n.tool.name, recipes: n.recipes }));
  return <ToolsClient needs={needs} hasRecipes={recipes.length > 0} />;
}
