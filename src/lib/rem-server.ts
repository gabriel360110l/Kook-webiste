import { NextResponse } from "next/server";
import { getT } from "./i18n-server";
import { getUserOrNull } from "./recipes";
import { magNog, type RemSoort } from "./rem";

/**
 * Slot voor onze API's: alleen met een account, en niet eindeloos vaak. De middleware kijkt ook al
 * of je bent ingelogd, maar dan hangt alles aan één slot. Geeft null als je door mag.
 */
export async function alleenLeden(soort: RemSoort): Promise<NextResponse | null> {
  const [user, t] = await Promise.all([getUserOrNull(), getT()]);
  if (!user) return NextResponse.json({ error: t("Je bent niet ingelogd.") }, { status: 401 });
  if (!magNog(soort, user.id)) return NextResponse.json({ error: t("Je hebt dit net heel vaak gedaan. Wacht een paar minuten en probeer het opnieuw.") }, { status: 429 });
  return null;
}
