import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Recht op inzage en overdraagbaarheid (AVG art. 15 en 20): al je gegevens als JSON-bestand.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });

  const [{ data: profile }, { data: recipes }, { data: shopping }, { data: plan }, { data: folders }] = await Promise.all([
    supabase.from("profiles").select("display_name, created_at").eq("id", user.id).maybeSingle(),
    supabase
      .from("recipes")
      .select("*, ingredients(position, quantity, unit, name), steps(position, text)")
      .order("created_at"),
    supabase.from("shopping_items").select("name, quantity, unit, aisle, checked, recipe_title, created_at").order("created_at"),
    supabase.from("meal_plan").select("day, servings, recipe_id, created_at").order("day"),
    supabase.from("collections").select("name, created_at, collection_recipes(recipe_id, added_at)").order("created_at"),
  ]);

  const body = {
    exported_at: new Date().toISOString(),
    account: { email: user.email, created_at: user.created_at, display_name: profile?.display_name ?? "" },
    recipes: recipes ?? [],
    shopping_list: shopping ?? [],
    meal_plan: plan ?? [],
    folders: folders ?? [],
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="kookboek-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
