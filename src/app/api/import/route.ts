import { NextResponse } from "next/server";
import { extractBasicMeta, extractRecipeFromHtml } from "@/lib/recipe-parser";
import { safeFetchText } from "@/lib/safe-fetch";
import { alleenLeden } from "@/lib/rem-server";
import { toDutch } from "@/lib/translator";
import { translationNote } from "@/lib/translate";
import { getLocale } from "@/lib/i18n-server";
import { makeT } from "@/lib/i18n";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const locale = await getLocale();
  const tr = makeT(locale);
  const stop = await alleenLeden("ophalen");
  if (stop) return stop;
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim().slice(0, 2000) : "";
  if (!url) return NextResponse.json({ error: tr("Plak eerst een link.") }, { status: 400 });

  try {
    const { text, finalUrl } = await safeFetchText(url);
    const recipe = extractRecipeFromHtml(text, finalUrl);
    const complete = !!recipe && !!(recipe.ingredients?.length || recipe.steps?.length);
    const found = complete ? recipe : { ...extractBasicMeta(text, finalUrl), ...(recipe ?? {}) };
    // Staat het recept in een andere taal? Dan maken we er meteen Nederlands van (niet als je de site in het Engels gebruikt).
    const t = locale === "en" ? { recipe: found, from: null } : await toDutch(found);
    return NextResponse.json({ recipe: t.recipe, complete, translation: translationNote(t, tr) });
  } catch (e) {
    const message = e instanceof Error && !e.name.includes("Timeout") ? e.message : "De website reageerde niet op tijd.";
    return NextResponse.json({ error: tr(message) }, { status: 422 });
  }
}
