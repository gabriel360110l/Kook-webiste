"use server";

import { revalidatePath } from "next/cache";
import { getOntdek } from "@/lib/ontdek";
import { createClient } from "@/lib/supabase/server";
import { isDay } from "@/lib/week";
import { saveOntdekRecipe } from "../../recepten/ontdek/actions";

const EIGEN = /^eigen:([0-9a-f-]{36})$/i;
const ONTDEK = /^ontdek:([a-z0-9-]{1,80})$/;

export type HoeBewaren = "vraag" | "vervang" | "erbij";

/**
 * Zet de gekozen gerechten in het weekmenu. Het weekmenu kan alleen je eigen recepten bevatten,
 * dus een gerecht uit Ontdek komt eerst in je eigen kookboek (één keer, ook als je het vaker kiest).
 */
export async function bewaarWeek(
  rijen: { day: string; id: string }[],
  personen: number,
  hoe: HoeBewaren,
): Promise<{ gepland?: number; nieuw?: number; bezet?: number; error?: string }> {
  const geldig = Array.isArray(rijen) ? rijen.slice(0, 7).filter((r) => isDay(r?.day) && (EIGEN.test(r.id) || ONTDEK.test(r.id))) : [];
  if (!geldig.length) return { error: "Er zijn geen dagen meer over om te vullen." };
  const servings = Math.max(1, Math.min(100, Math.round(Number(personen) || 2)));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Je bent niet ingelogd." };

  const dagen = [...new Set(geldig.map((r) => r.day))].sort();
  const oud = await supabase.from("meal_plan").select("id, day").gte("day", dagen[0]).lte("day", dagen[dagen.length - 1]);
  if (oud.error) return { error: "Het weekmenu kon niet geladen worden." };
  const bezet = (oud.data ?? []).filter((r) => dagen.includes(r.day));
  if (hoe === "vraag" && bezet.length) return { bezet: new Set(bezet.map((r) => r.day)).size };

  const eigenId = new Map<string, string>();
  let nieuw = 0;
  for (const id of new Set(geldig.map((r) => r.id))) {
    const eigen = EIGEN.exec(id)?.[1];
    if (eigen) {
      eigenId.set(id, eigen);
      continue;
    }
    const r = getOntdek(ONTDEK.exec(id)![1]);
    if (!r) return { error: "Dit recept bestaat niet meer." };
    const al = await supabase.from("recipes").select("id").eq("title", r.title).like("notes", "Uit Ontdek:%").limit(1);
    if (al.data?.[0]) {
      eigenId.set(id, al.data[0].id);
      continue;
    }
    const res = await saveOntdekRecipe(r.slug);
    if (!res.id || res.error) return { error: res.error ?? "Opslaan lukte niet." };
    eigenId.set(id, res.id);
    nieuw++;
  }

  const { error } = await supabase.from("meal_plan").insert(geldig.map((r) => ({ day: r.day, recipe_id: eigenId.get(r.id)!, servings })));
  if (error) return { error: "Toevoegen aan je weekmenu lukte niet." };
  // Pas weghalen als het nieuwe menu er staat, zodat je nooit een lege week overhoudt.
  if (hoe === "vervang" && bezet.length) await supabase.from("meal_plan").delete().in("id", bezet.map((r) => r.id));
  revalidatePath("/weekmenu");
  return { gepland: geldig.length, nieuw };
}
