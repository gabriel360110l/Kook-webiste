"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link2, PenLine, Plus, Video } from "lucide-react";
import { useT } from "./I18nProvider";

const options = [
  { href: "/recepten/nieuw", icon: PenLine, title: "Zelf schrijven", text: "Typ je eigen recept", tone: "bg-primary/10 text-primary" },
  { href: "/recepten/nieuw?bron=link", icon: Link2, title: "Plak een link", text: "Van een receptensite", tone: "bg-secondary/10 text-secondary" },
  { href: "/recepten/nieuw?bron=tiktok", icon: Video, title: "Video-link", text: "TikTok, Instagram, YouTube…", tone: "bg-accent/10 text-accent" },
];

/** De ronde plus-knop rechtsonder, met drie keuzes. */
export function AddRecipeButton() {
  const t = useT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="no-print">
      <AnimatePresence>
        {open && (
          <motion.button
            aria-label={t("Sluiten")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-ink-deep/20 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>
      <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-5 z-50 flex flex-col items-end gap-3 md:bottom-8 md:right-8">
        <AnimatePresence>
          {open &&
            options.map((o, i) => (
              <motion.div
                key={o.href}
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95, transition: { duration: 0.12 } }}
                transition={{ type: "spring", stiffness: 420, damping: 28, delay: (options.length - 1 - i) * 0.04 }}
              >
                <Link
                  href={o.href}
                  onClick={() => setOpen(false)}
                  className="flex w-64 items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-5 shadow-xl shadow-primary/10 transition hover:-translate-x-1"
                >
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${o.tone}`}>
                    <o.icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{t(o.title)}</span>
                    <span className="block text-sm text-muted-foreground">{t(o.text)}</span>
                  </span>
                </Link>
              </motion.div>
            ))}
        </AnimatePresence>
        <motion.button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? t("Menu sluiten") : t("Recept toevoegen")}
          whileTap={{ scale: 0.92 }}
          className="grid h-16 w-16 place-items-center rounded-full bg-primary text-on-primary shadow-2xl shadow-primary/40 transition-colors hover:bg-primary-hover"
        >
          <motion.span animate={{ rotate: open ? 135 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <Plus className="h-8 w-8" strokeWidth={2.5} />
          </motion.span>
        </motion.button>
      </div>
    </div>
  );
}
