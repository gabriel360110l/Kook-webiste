"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TERUG_COOKIE, veiligPad } from "@/lib/toegang";
import { useT } from "./I18nProvider";
import { FOUT, KNOP, LABEL, TEKSTLINK, VELD } from "./veld";

const ERRORS: Record<string, string> = {
  "Invalid login credentials": "E-mail of wachtwoord klopt niet.",
  "Email not confirmed": "Bevestig eerst je e-mail. Kijk in je inbox (en in de spam).",
  "User already registered": "Er is al een account met dit e-mailadres. Probeer in te loggen.",
};

/** Waarom je hier bent, als je van een andere pagina komt. */
function waarom(naar: string, nieuw: boolean) {
  if (naar.startsWith("/weekmenu/vullen")) return nieuw ? "Met een account blijft je week bewaard." : "Log in om je week te bewaren.";
  if (naar.startsWith("/boodschappen")) return nieuw ? "Met een account krijg je je eigen boodschappenlijst." : "Log in om je boodschappenlijst te zien.";
  if (naar.startsWith("/weekmenu")) return nieuw ? "Met een account krijg je je eigen weekmenu." : "Log in om je weekmenu te zien.";
  if (/^\/(recepten\/ontdek|gerecht|recept|r)\//.test(naar)) return nieuw ? "Met een account open en bewaar je dit recept." : "Log in om dit recept te openen.";
  return nieuw ? "" : "Log in om je recepten te zien.";
}

function authError(message: string) {
  if (ERRORS[message]) return ERRORS[message];
  if (/rate limit/i.test(message)) return "Te veel pogingen. Wacht even en probeer het opnieuw.";
  if (/password/i.test(message)) return "Kies een sterker wachtwoord van minstens 8 tekens.";
  return "Er ging iets mis. Probeer het opnieuw.";
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const t = useT();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(params.get("fout") === "link" ? t("Die link werkt niet meer. Log opnieuw in.") : "");
  const [sent, setSent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const isRegister = mode === "register";
  const naar = veiligPad(params.get("next"));
  const reden = waarom(naar, isRegister);
  const metNaar = (href: string) => (params.get("next") ? `${href}?next=${encodeURIComponent(naar)}` : href);
  const onthoud = () => {
    if (params.get("next")) document.cookie = `${TERUG_COOKIE}=${naar}; path=/; max-age=3600; samesite=lax`;
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    const name = String(form.get("name") ?? "").trim();

    if (isRegister && password.length < 8) return setError(t("Je wachtwoord moet minstens 8 tekens hebben."));
    if (isRegister && !agreed) return setError(t("Ga akkoord met de voorwaarden en het privacybeleid."));

    setLoading(true);
    onthoud();
    const supabase = createClient();
    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name }, emailRedirectTo: `${location.origin}/auth/callback` },
      });
      setLoading(false);
      if (error) return setError(t(authError(error.message)));
      if (data.session) {
        router.push(naar);
        router.refresh();
      } else setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return setError(t(authError(error.message)));
      router.push(naar);
      router.refresh();
    }
  }

  async function withGoogle() {
    onthoud();
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    if (error) setError(t("Inloggen met Google is nog niet ingesteld."));
  }

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <MailCheck className="h-12 w-12 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <h1 className="mt-5 font-serif text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{t("Check je e-mail")}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {t("We hebben je een link gestuurd. Klik daarop om je account te bevestigen. Niks gekregen? Kijk ook in je spam.")}
        </p>
        <Link href={metNaar("/inloggen")} className={`mt-5 ${TEKSTLINK}`}>{t("Naar inloggen")}</Link>
      </motion.div>
    );
  }

  return (
    <div>
      <h1 className="font-serif text-4xl font-bold [overflow-wrap:anywhere] sm:text-5xl">{isRegister ? t("Maak je kookboek") : t("Welkom terug")}</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        {reden && t(reden)} {isRegister && t("Gratis en zonder reclame. Het duurt een halve minuut.")}
      </p>

      <button
        type="button"
        onClick={withGoogle}
        className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-xl border border-muted-foreground/60 bg-card px-4 text-lg font-semibold transition hover:bg-muted active:scale-[0.99]"
      >
        <GoogleIcon /> {t("Doorgaan met Google")}
      </button>

      <div className="my-5 flex items-center gap-3 text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> {t("of met e-mail")} <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {isRegister && (
          <Field label={t("Je naam")} name="name" maxLength={60} autoComplete="given-name" placeholder={t("Bijv. Sam")} />
        )}
        <Field label={t("E-mailadres")} name="email" type="email" autoComplete="email" placeholder={t("jij@voorbeeld.nl")} required />
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className={LABEL}>{t("Wachtwoord")}</label>
            {!isRegister && (
              <Link href="/wachtwoord-vergeten" className={TEKSTLINK}>{t("Vergeten?")}</Link>
            )}
          </div>
          <div className={`relative ${isRegister ? "mt-1.5" : ""}`}>
            <input
              id="password"
              name="password"
              type={showPw ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 8 : undefined}
              className={`${VELD} pr-14`}
              placeholder={isRegister ? t("Minstens 8 tekens") : ""}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute inset-y-0 right-0 grid w-14 place-items-center text-muted-foreground hover:text-foreground"
              aria-label={showPw ? t("Wachtwoord verbergen") : t("Wachtwoord tonen")}
            >
              {showPw ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isRegister && (
          <label className="flex items-start gap-3 py-2">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-6 w-6 shrink-0 accent-[var(--primary)]"
            />
            <span>
              {t("Ik ga akkoord met de")} <Link href="/voorwaarden" className="font-medium text-primary underline">{t("voorwaarden")}</Link> {t("en het")}{" "}
              <Link href="/privacy" className="font-medium text-primary underline">{t("privacybeleid")}</Link>.
            </span>
          </label>
        )}

        <AnimatePresence>
          {error && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={FOUT}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={loading}
          className={KNOP}
        >
          {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {isRegister ? t("Account maken") : t("Inloggen")}
        </button>
      </form>

      <p className="mt-4 flex flex-wrap items-center gap-x-2 text-[17px]">
        {isRegister ? t("Heb je al een account?") : t("Nog geen account?")}{" "}
        <Link href={metNaar(isRegister ? "/inloggen" : "/registreren")} className={TEKSTLINK}>
          {isRegister ? t("Inloggen") : t("Maak er gratis een")}
        </Link>
      </p>

      <section aria-labelledby="zonder" className="mt-8 border-t-2 border-foreground pt-4">
        <h2 id="zonder" className="font-serif text-2xl font-bold">{t("Zonder account kan ook")}</h2>
        <ul className="mt-1">
          {[
            { href: "/weekmenu/vullen", tekst: t("Laat je week vullen, met prijzen") },
            { href: "/recepten/ontdek", tekst: t("Bekijk alle recepten") },
          ].map((x) => (
            <li key={x.href} className="border-b border-border last:border-0">
              <Link href={x.href} className="flex min-h-14 items-center justify-between gap-3 text-lg font-semibold hover:text-primary">{x.tekst} <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  const { label, ...rest } = props;
  return (
    <div>
      <label htmlFor={rest.name} className={LABEL}>{label}</label>
      <input
        id={rest.name}
        {...rest}
        className={`mt-1.5 ${VELD}`}
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
