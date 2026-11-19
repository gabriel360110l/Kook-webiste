import { NextResponse } from "next/server";
import { extractBasicMeta, extractRecipeFromHtml } from "@/lib/recipe-parser";
import { safeFetchText } from "@/lib/safe-fetch";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url) return NextResponse.json({ error: "Plak eerst een link." }, { status: 400 });

  try {
    const { text, finalUrl } = await safeFetchText(url);
    const recipe = extractRecipeFromHtml(text, finalUrl);
    if (recipe && (recipe.ingredients?.length || recipe.steps?.length)) {
      return NextResponse.json({ recipe, complete: true });
    }
    return NextResponse.json({ recipe: { ...extractBasicMeta(text, finalUrl), ...(recipe ?? {}) }, complete: false });
  } catch (e) {
    const message = e instanceof Error && !e.name.includes("Timeout") ? e.message : "De website reageerde niet op tijd.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
