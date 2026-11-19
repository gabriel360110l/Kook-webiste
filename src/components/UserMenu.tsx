"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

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

  return (
    <div className="relative ml-1" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Accountmenu"
        className="grid h-10 w-10 place-items-center rounded-full bg-accent/15 font-semibold text-accent ring-1 ring-accent/30 transition hover:bg-accent/25"
      >
        {initial}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-primary/10"
          >
            <div className="border-b border-border px-4 py-3">
              <p className="truncate font-semibold">{name || "Kok"}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
            <div className="p-1.5 text-sm">
              <Link role="menuitem" href="/recepten" className="block rounded-lg px-3 py-2 hover:bg-muted sm:hidden">Mijn recepten</Link>
              <Link role="menuitem" href="/recepten?favorieten=1" className="block rounded-lg px-3 py-2 hover:bg-muted sm:hidden">Favorieten</Link>
              <Link role="menuitem" href="/account" className="block rounded-lg px-3 py-2 hover:bg-muted">Account en privacy</Link>
              <form action="/auth/uitloggen" method="post">
                <button role="menuitem" className="w-full rounded-lg px-3 py-2 text-left text-destructive hover:bg-destructive/10">Uitloggen</button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
