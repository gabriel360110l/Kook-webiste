"use server";

import { netEmail } from "@/lib/app-melding";
import { meldClient } from "@/lib/app-melding-data";
import { getLocale } from "@/lib/i18n-server";

export type MeldStand = { klaar?: boolean; fout?: "adres" | "mislukt"; email?: string };

/** Zet een e-mailadres op de lijst voor één mail zodra de app er is. */
export async function meldAan(_vorige: MeldStand, formulier: FormData): Promise<MeldStand> {
  // Onzichtbaar veld: alleen robots vullen dit in. Die krijgen gewoon "gelukt" te zien.
  if (formulier.get("website")) return { klaar: true };
  const invoer = String(formulier.get("email") ?? "").slice(0, 300);
  const email = netEmail(invoer);
  if (!email) return { fout: "adres", email: invoer };
  try {
    const { error } = await meldClient().rpc("app_signup", { p_email: email, p_locale: await getLocale() });
    return error ? { fout: "mislukt", email: invoer } : { klaar: true };
  } catch {
    return { fout: "mislukt", email: invoer };
  }
}
