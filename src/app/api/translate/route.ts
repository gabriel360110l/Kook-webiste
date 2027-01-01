import { NextResponse } from "next/server";
import { toDutch } from "@/lib/translator";
import { translationNote, type TranslatableRecipe } from "@/lib/translate";
import { getT } from "@/lib/i18n-server";
import { alleenLeden } from "@/lib/rem-server";

export const runtime = "nodejs";

/** Vertaalt een recept uit het formulier naar het Nederlands. */
export async function POST(request: Request) {
  const tr = await getT();
  const stop = await alleenLeden("vertalen");
  if (stop) return stop;
  const body = (await request.json().catch(() => null)) as { recipe?: TranslatableRecipe } | null;
  const r = body?.recipe;
  if (!r || typeof r !== "object") return NextResponse.json({ error: tr("Geen recept meegestuurd.") }, { status: 400 });
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const recipe = {
    title: str(r.title, 200),
    description: str(r.description, 2000),
    notes: str(r.notes, 10000),
    ingredients: (Array.isArray(r.ingredients) ? r.ingredients : []).slice(0, 200).map((i) => ({
      quantity: typeof i?.quantity === "number" && Number.isFinite(i.quantity) ? i.quantity : null,
      unit: str(i?.unit, 40),
      name: str(i?.name, 300),
    })),
    steps: (Array.isArray(r.steps) ? r.steps : []).slice(0, 100).map((s) => str(s, 5000)),
  };
  const t = await toDutch(recipe);
  if (!t.from) return NextResponse.json({ error: tr("Dit recept is al Nederlands, of we herkennen de taal niet.") }, { status: 422 });
  if (t.failed) return NextResponse.json({ error: tr("Vertalen lukte nu niet. Probeer het later nog eens.") }, { status: 503 });
  return NextResponse.json({ recipe: t.recipe, translation: translationNote(t, tr) });
}
