import { createServerClient } from "@supabase/ssr";
import { moetInloggen, veiligPad } from "@/lib/toegang";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const needsLogin = moetInloggen(path);
  const isAuthPage = path === "/inloggen" || path === "/registreren";

  if (!user && needsLogin) {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "Je bent niet ingelogd." }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/inloggen";
    url.search = new URLSearchParams({ next: path + request.nextUrl.search }).toString();
    return NextResponse.redirect(url);
  }
  if (user && isAuthPage) {
    return NextResponse.redirect(new URL(veiligPad(request.nextUrl.searchParams.get("next")), request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
