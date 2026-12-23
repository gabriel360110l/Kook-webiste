import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TERUG_COOKIE, veiligPad } from "@/lib/toegang";

// Hier komt de gebruiker terug na Google-login of na het bevestigen van zijn e-mail.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const jar = await cookies();
  const safeNext = veiligPad(searchParams.get("next") ?? jar.get(TERUG_COOKIE)?.value);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) jar.delete(TERUG_COOKIE);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  return NextResponse.redirect(`${origin}/inloggen?fout=link`);
}
