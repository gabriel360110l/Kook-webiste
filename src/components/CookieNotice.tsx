"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { reopenConsent, setConsent, useConsent } from "@/lib/consent";
import { useT } from "./I18nProvider";

export function CookieNotice() {
  const consent = useConsent();
  const t = useT();
  return (
    <AnimatePresence>
      {!consent.decided && (
        <motion.div
          role="dialog"
          aria-labelledby="cookie-title"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="no-print fixed inset-x-3 bottom-3 z-50 max-w-md rounded-2xl sm:bottom-5 sm:left-auto sm:right-5 border border-border bg-card p-5 shadow-xl shadow-primary/10"
        >
          <h2 id="cookie-title" className="font-serif text-lg font-semibold">{t("Even over cookies")}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t("We gebruiken alleen cookies die nodig zijn om in te loggen en om je instellingen te onthouden. Geen reclame, geen tracking. TikTok-video's plaatsen wel cookies van TikTok; die laden we alleen als jij dat goed vindt.")}{" "}
            <Link href="/cookies" className="font-medium text-primary underline underline-offset-2">{t("Meer info")}</Link>
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => setConsent({ externalMedia: true })}
              className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover active:scale-[0.98]"
            >
              {t("Video's toestaan")}
            </button>
            <button
              onClick={() => setConsent({ externalMedia: false })}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted active:scale-[0.98]"
            >
              {t("Alleen noodzakelijk")}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CookieSettingsButton() {
  const t = useT();
  return (
    <button type="button" onClick={reopenConsent} className="min-h-11 hover:text-primary">
      {t("Cookie-instellingen")}
    </button>
  );
}
