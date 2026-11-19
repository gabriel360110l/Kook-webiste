"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseIngredientLine } from "@/lib/recipe-parser";
import { aisleFor, planMerge, type NewItem, type ShoppingItem } from "@/lib/shopping";

const COLUMNS = "id, name, quantity, unit, aisle, checked, recipe_id, recipe_title, created_at";

async function client() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function listShopping(): Promise<{ items: ShoppingItem[]; missingTable?: boolean }> {
  const { supabase, user } = await client();
  if (!user) return { items: [] };
  const { data, error } = await supabase.from("shopping_items").select(COLUMNS).order("created_at");
  if (error) return { items: [], missingTable: error.code === "42P01" || error.code === "PGRST205" };
  return { items: (data ?? []).map((d) => ({ ...d, quantity: d.quantity === null ? null : Number(d.quantity) })) as ShoppingItem[] };
}

function cleanItems(items: NewItem[]): NewItem[] {
  return items.slice(0, 300).map((i) => ({
    name: String(i.name ?? "").trim().slice(0, 300),
    unit: String(i.unit ?? "").trim().slice(0, 40),
    quantity: typeof i.quantity === "number" && Number.isFinite(i.quantity) && i.quantity >= 0 ? Math.min(i.quantity, 999999) : null,
    recipe_id: typeof i.recipe_id === "string" && /^[0-9a-f-]{36}$/i.test(i.recipe_id) ? i.recipe_id : null,
    recipe_title: String(i.recipe_title ?? "").slice(0, 200),
  }));
}

/** Zet ingrediënten op de lijst; dezelfde dingen worden opgeteld. Geeft het aantal nieuwe regels terug. */
export async function addToShopping(items: NewItem[]): Promise<{ added?: number; merged?: number; error?: string }> {
  const { supabase, user } = await client();
  if (!user) return { error: "Je bent niet ingelogd." };
  const incoming = cleanItems(items).filter((i) => i.name);
  if (!incoming.length) return { added: 0, merged: 0 };

  const { data: existing, error } = await supabase.from("shopping_items").select("id, name, quantity, unit, checked");
  if (error) return { error: "De boodschappenlijst is nog niet klaar. Voer eerst de database-update uit." };
  const plan = planMerge(
    (existing ?? []).map((e) => ({ ...e, quantity: e.quantity === null ? null : Number(e.quantity) })),
    incoming,
  );
  for (const u of plan.updates) {
    await supabase.from("shopping_items").update({ quantity: u.quantity }).eq("id", u.id);
  }
  if (plan.inserts.length) {
    const { error: insErr } = await supabase.from("shopping_items").insert(
      plan.inserts.map((i) => ({ name: i.name, quantity: i.quantity, unit: i.unit, aisle: i.aisle, recipe_id: i.recipe_id ?? null, recipe_title: i.recipe_title ?? "" })),
    );
    if (insErr) return { error: "Toevoegen lukte niet." };
  }
  revalidatePath("/", "layout");
  return { added: plan.inserts.length, merged: plan.updates.length };
}

/** Eén regel die je zelf typt, zoals "2 pakken melk". */
export async function addTypedItem(text: string): Promise<{ item?: ShoppingItem; error?: string }> {
  const { supabase, user } = await client();
  if (!user) return { error: "Je bent niet ingelogd." };
  const line = String(text ?? "").trim().slice(0, 300);
  if (!line) return { error: "Typ eerst iets." };
  const parsed = parseIngredientLine(line);
  const name = parsed.name || line;
  const { data, error } = await supabase
    .from("shopping_items")
    .insert({ name, quantity: parsed.quantity, unit: parsed.unit, aisle: aisleFor(name) })
    .select(COLUMNS)
    .single();
  if (error || !data) return { error: "Toevoegen lukte niet." };
  revalidatePath("/", "layout");
  return { item: { ...data, quantity: data.quantity === null ? null : Number(data.quantity) } as ShoppingItem };
}

export async function setChecked(id: string, checked: boolean) {
  const { supabase } = await client();
  await supabase.from("shopping_items").update({ checked }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function removeItem(id: string) {
  const { supabase } = await client();
  await supabase.from("shopping_items").delete().eq("id", id);
  revalidatePath("/", "layout");
}

export async function clearShopping(onlyChecked: boolean) {
  const { supabase, user } = await client();
  if (!user) return;
  let q = supabase.from("shopping_items").delete().eq("user_id", user.id);
  if (onlyChecked) q = q.eq("checked", true);
  await q;
  revalidatePath("/", "layout");
}
