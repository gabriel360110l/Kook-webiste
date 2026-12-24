"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link2, PenLine, Plus, Video } from "lucide-react";
import { useT } from "./I18nProvider";

const options = [
  { href: "/recepten/nieuw", icon: PenLine, title: "Zelf schrijven", text: "Typ je eigen recept" },
  { href: "/recepten/nieuw?bron=link", icon: Link2, title: "Plak een link", text: "Van een receptensite" },
  { href: "/recepten/nieuw?bron=tiktok", icon: Video, title: "Video-link", text: "TikTok, Instagram, YouTube…" },
];

/** De knop naast "Mijn recepten", met drie keuzes. */
export function AddRecipeButton() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const knop = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      knop.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="no-print shrink-0">
      <AnimatePresence>
        {open && (
          <motion.button
            tabIndex={-1}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-ink-deep/20 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>
      <div className={`relative ${open ? "z-50" : ""}`}>
        <button
          ref={knop}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? undefined : t("Nieuw recept")}
          className="flex min-h-12 items-center gap-1.5 rounded-xl bg-primary px-4 text-lg font-bold text-on-primary transition-colors hover:bg-primary-hover"
        >
          <motion.span initial={false} animate={{ rotate: open ? 135 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <Plus className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
          </motion.span>
          {open ? t("Sluiten") : <>{t("Nieuw")} <span className="max-sm:hidden">{t("recept")}</span></>}
        </button>
        <AnimatePresence>
          {open && (
            <motion.ul
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
              transition={{ duration: 0.18 }}
              className="absolute right-0 top-full mt-2 w-[min(19rem,calc(100vw-2.5rem))] divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
            >
              {options.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} onClick={() => setOpen(false)} className="flex min-h-[72px] items-center gap-4 px-4 py-3 transition-colors hover:bg-muted">
                    <o.icon className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      <span className="block text-lg font-semibold leading-snug">{t(o.title)}</span>
                      <span className="block text-[15px] text-muted-foreground">{t(o.text)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
