import { NextResponse } from "next/server";
import { getT } from "./i18n-server";
import { magNog, type RemSoort } from "./rem";
import { createClient } from "./supabase/server";

/** De teller per dag in de database (use_turn). Die geldt voor alle servers samen. */
const PER_DAG: Record<RemSoort, string> = { ophalen: "import", vertalen: "translate" };

/**
 * Slot voor onze API's: alleen met een account, en niet eindeloos vaak. De middleware kijkt ook al
 * of je bent ingelogd, maar dan hangt alles aan één slot. Geeft null als je door mag.
 */
export async function alleenLeden(soort: RemSoort): Promise<NextResponse | null> {
  const [supabase, t] = await Promise.all([createClient(), getT()]);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: t("Je bent niet ingelogd.") }, { status: 401 });
  if (!magNog(soort, user.id)) return NextResponse.json({ error: t("Je hebt dit net heel vaak gedaan. Wacht een paar minuten en probeer het opnieuw.") }, { status: 429 });
  const { data, error } = await supabase.rpc("use_turn", { what: PER_DAG[soort] });
  if (error) return NextResponse.json({ error: t("Dat lukte niet. Probeer het nog eens.") }, { status: 503 });
  if (data !== true) return NextResponse.json({ error: t("Je hebt dit vandaag al heel vaak gedaan. Morgen kan het weer.") }, { status: 429 });
  return null;
}
