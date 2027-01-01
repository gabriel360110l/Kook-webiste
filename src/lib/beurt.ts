import { NextResponse } from "next/server";
import { getT } from "./i18n-server";
import { createClient } from "./supabase/server";

/**
 * Mag deze persoon nu iets ophalen of vertalen? Geeft een antwoord terug als het niet mag, anders null.
 * De maxima per dag staan in de database (use_turn), want op de server zelf kunnen we niet onthouden wie wat deed.
 */
export async function beurtOp(wat: "import" | "video" | "translate"): Promise<NextResponse | null> {
  const [supabase, t] = await Promise.all([createClient(), getT()]);
  // De middleware kijkt dit ook na, maar een slot hoort op de deur zelf.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: t("Je bent niet ingelogd.") }, { status: 401 });
  const { data, error } = await supabase.rpc("use_turn", { what: wat });
  // Database-update nog niet gedaan? Dan tellen we nog niet.
  if (error?.code === "PGRST202") return null;
  if (error) return NextResponse.json({ error: t("Dat lukte niet. Probeer het nog eens.") }, { status: 503 });
  if (data !== true) return NextResponse.json({ error: t("Je hebt dit vandaag al heel vaak gedaan. Morgen kan het weer.") }, { status: 429 });
  return null;
}
