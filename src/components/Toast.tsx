"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useT } from "./I18nProvider";

type ToastData = { id: number; text: string; href?: string; action?: string };
const ToastContext = createContext<(t: Omit<ToastData, "id">) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

/** Klein meldingetje onderin ("6 dingen op je lijst"), verdwijnt vanzelf. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const t = useT();
  const [toast, setToast] = useState<ToastData | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((t: Omit<ToastData, "id">) => {
    clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[95] flex justify-center px-4 md:bottom-8" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink-deep py-3 pl-4 pr-3 text-on-ink ring-1 ring-on-ink/10 shadow-2xl"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#86efac]" />
              <span className="text-sm font-medium">{toast.text}</span>
              {toast.href && (
                <Link href={toast.href} className="rounded-lg bg-background/15 px-3 py-1.5 text-sm font-semibold transition hover:bg-background/25">
                  {toast.action ?? t("Bekijk")}
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
