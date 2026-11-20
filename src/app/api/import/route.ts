import { NextResponse } from "next/server";
import { extractBasicMeta, extractRecipeFromHtml } from "@/lib/recipe-parser";
import { safeFetchText } from "@/lib/safe-fetch";
import { toDutch } from "@/lib/translator";
import { translationNote } from "@/lib/translate";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url) return NextResponse.json({ error: "Plak eerst een link." }, { status: 400 });

  try {
    const { text, finalUrl } = await safeFetchText(url);
    const recipe = extractRecipeFromHtml(text, finalUrl);
    const complete = !!recipe && !!(recipe.ingredients?.length || recipe.steps?.length);
    const found = complete ? recipe : { ...extractBasicMeta(text, finalUrl), ...(recipe ?? {}) };
    // Staat het recept in een andere taal? Dan maken we er meteen Nederlands van.
    const t = await toDutch(found);
    return NextResponse.json({ recipe: t.recipe, complete, translation: translationNote(t) });
  } catch (e) {
    const message = e instanceof Error && !e.name.includes("Timeout") ? e.message : "De website reageerde niet op tijd.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
