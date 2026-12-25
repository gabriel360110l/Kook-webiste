"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Languages, Moon, Settings } from "lucide-react";
import { LOCALE_COOKIE, THEME_COOKIE, preferenceCookie, THEME_COLORS, type Locale, type Theme } from "@/lib/i18n";
import { useLocale, useSavedTheme, useT } from "./I18nProvider";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeSystemDark(cb: () => void) {
  const mq = window.matchMedia(DARK_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Klein menu rechtsboven: donkere modus aan/uit en de taal. Wordt onthouden in een cookie op dit apparaat. */
export function SettingsMenu() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(useSavedTheme());
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const systemDark = useSyncExternalStore(subscribeSystemDark, () => window.matchMedia(DARK_QUERY).matches, () => false);
  const dark = theme === "dark" || (theme === "system" && systemDark);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function applyTheme(next: Theme) {
    setTheme(next);
    const root = document.documentElement;
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    document.cookie = preferenceCookie(THEME_COOKIE, next);
    // Kleur van de adresbalk op telefoons meteen mee laten veranderen.
    const isDark = next === "dark" || (next === "system" && window.matchMedia(DARK_QUERY).matches);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", isDark ? THEME_COLORS.dark : THEME_COLORS.light));
  }

  function applyLocale(next: Locale) {
    if (next === locale) return;
    document.cookie = preferenceCookie(LOCALE_COOKIE, next);
    document.documentElement.lang = next;
    startTransition(() => router.refresh());
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={t("Instellingen")}
        title={t("Instellingen")}
        className={`grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground ${open ? "bg-muted text-foreground" : ""}`}
      >
        <motion.span animate={{ rotate: open ? 60 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="inline-flex">
          <Settings className="h-5 w-5" />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="group"
            aria-label={t("Instellingen")}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-[18.5rem] origin-top-right rounded-2xl border border-border bg-card p-2 text-sm shadow-xl shadow-primary/10"
          >
            <div className="flex items-center gap-3 rounded-xl px-3 py-3">
              <Moon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p id={`${id}-dark`} className="font-semibold">{t("Donkere modus")}</p>
                <p className="text-xs text-muted-foreground">
                  {theme === "system" ? (
                    t("Volgt nu je apparaat")
                  ) : (
                    <button onClick={() => applyTheme("system")} className="underline underline-offset-2 hover:text-primary">
                      {t("Volg mijn apparaat")}
                    </button>
                  )}
                </p>
              </div>
              <Switch labelledBy={`${id}-dark`} on={dark} onChange={(v) => applyTheme(v ? "dark" : "light")} />
            </div>

            <div className="mx-3 h-px bg-border" />

            <div className="px-3 py-3">
              <p id={`${id}-lang`} className="flex items-center gap-3 font-semibold">
                <Languages className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> {t("Taal")}
              </p>
              <div role="radiogroup" aria-labelledby={`${id}-lang`} className={`mt-2.5 grid grid-cols-2 rounded-xl bg-muted p-1 ${pending ? "opacity-70" : ""}`}>
                {(
                  [
                    ["nl", "Nederlands"],
                    ["en", "English"],
                  ] as const
                ).map(([code, label]) => {
                  const on = locale === code;
                  return (
                    <button
                      key={code}
                      role="radio"
                      aria-checked={on}
                      lang={code}
                      onClick={() => applyLocale(code)}
                      className={`relative rounded-lg px-3 py-2 font-semibold transition-colors ${on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {on && <motion.span layoutId={`${id}-lang-pill`} className="absolute inset-0 rounded-lg bg-card shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Schuifje aan/uit. */
function Switch({ on, onChange, labelledBy }: { on: boolean; onChange: (v: boolean) => void; labelledBy: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? "bg-primary" : "bg-foreground/20"}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 32 }}
        className={`h-6 w-6 rounded-full bg-card shadow ${on ? "ml-auto" : ""}`}
      />
    </button>
  );
}
