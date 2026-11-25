"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarPlus, Check, Copy, Link2, Share2, ShoppingBasket, X } from "lucide-react";
import { addDays, dayName, dayNumber, todayNL } from "@/lib/week";
import { useLocale, useT } from "./I18nProvider";
import { PublishBox, type PublishInfo } from "./openbaar/PublishBox";
import { useToast } from "./Toast";

const spring = { type: "spring" as const, stiffness: 420, damping: 32 };

export interface RecipeActionHandlers {
  onAddToList: () => Promise<{ added?: number; merged?: number; error?: string }>;
  onPlan: (day: string) => Promise<{ error?: string }>;
  shareToken: string | null;
  onShare: () => Promise<{ token?: string; error?: string }>;
  onStopShare: () => Promise<void>;
  /** Openbaar maken (alleen bij je eigen recepten). */
  publish?: PublishInfo;
}

/** De knoppen onder een recept: op de lijst, in het weekmenu, delen. */
export function RecipeActions({ title, ingredientCount, handlers, extra }: { title: string; ingredientCount: number; handlers: RecipeActionHandlers; extra?: (pill: string) => React.ReactNode }) {
  const toast = useToast();
  const t = useT();
  const locale = useLocale();
  const [listBusy, setListBusy] = useState(false);
  const [listDone, setListDone] = useState(false);
  const [dialog, setDialog] = useState<"plan" | "share" | null>(null);

  const addToList = async () => {
    setListBusy(true);
    const res = await handlers.onAddToList();
    setListBusy(false);
    if (res.error) return toast({ text: t(res.error) });
    setListDone(true);
    toast({ text: t(ingredientCount === 1 ? "{n} ingrediënt op je lijst" : "{n} ingrediënten op je lijst", { n: ingredientCount }), href: "/boodschappen", action: t("Naar lijst") });
  };

  const pill = "inline-flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary active:scale-[0.97] disabled:opacity-60";

  return (
    <>
      <div className={`no-print mt-4 grid gap-2 sm:flex sm:flex-wrap ${ingredientCount > 0 && extra ? "grid-cols-2" : "grid-cols-3"}`}>
        {ingredientCount > 0 && (
          <button onClick={addToList} disabled={listBusy} className={`${pill} ${listDone ? "border-accent/40 text-accent" : ""}`}>
            <motion.span key={listDone ? "done" : "add"} initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="inline-flex">
              {listDone ? <Check className="h-4 w-4" /> : <ShoppingBasket className="h-4 w-4" />}
            </motion.span>
            {listBusy ? t("Bezig…") : listDone ? t("Op je lijst") : <><span className="sm:hidden">{t("Op de lijst")}</span><span className="hidden sm:inline">{t("Op boodschappenlijst")}</span></>}
          </button>
        )}
        <button onClick={() => setDialog("plan")} className={pill}>
          <CalendarPlus className="h-4 w-4" /> <span className="sm:hidden">{t("Weekmenu")}</span><span className="hidden sm:inline">{t("In weekmenu")}</span>
        </button>
        <button onClick={() => setDialog("share")} className={pill}>
          <Share2 className="h-4 w-4" /> {t("Delen")}
        </button>
        {extra?.(pill)}
      </div>

      <AnimatePresence>
        {dialog === "plan" && (
          <Sheet title={t("Wanneer eet je dit?")} onClose={() => setDialog(null)}>
            <PlanDays
              onPick={async (day) => {
                setDialog(null);
                const res = await handlers.onPlan(day);
                if (res.error) toast({ text: t(res.error) });
                else toast({ text: t("Gepland op {day}", { day: day === todayNL() ? t("vandaag") : dayName(day, "long", locale) }), href: `/weekmenu?week=${day}`, action: t("Weekmenu") });
              }}
            />
          </Sheet>
        )}
        {dialog === "share" && (
          <Sheet title={t("Recept delen")} onClose={() => setDialog(null)}>
            <ShareBox title={title} handlers={handlers} />
            {handlers.publish && <PublishBox info={handlers.publish} />}
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}

function PlanDays({ onPick }: { onPick: (day: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const today = todayNL();
  const days = Array.from({ length: 8 }, (_, i) => addDays(today, i));
  return (
    <div className="grid grid-cols-2 gap-2 p-5 pt-1">
      {days.map((d, i) => (
        <button key={d} onClick={() => onPick(d)} className="rounded-2xl border border-border bg-background px-4 py-3 text-left transition hover:border-primary/40 hover:bg-primary/5 active:scale-[0.98]">
          <span className="block font-semibold capitalize">{i === 0 ? t("Vandaag") : i === 1 ? t("Morgen") : dayName(d, "long", locale)}</span>
          <span className="text-sm text-muted-foreground">{dayNumber(d, locale)}</span>
        </button>
      ))}
    </div>
  );
}

function ShareBox({ title, handlers }: { title: string; handlers: RecipeActionHandlers }) {
  const t = useT();
  const [token, setToken] = useState(handlers.shareToken);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const url = token ? `${window.location.origin}/r/${token}` : "";

  const create = async () => {
    setBusy(true);
    setError("");
    const res = await handlers.onShare();
    setBusy(false);
    if (res.token) setToken(res.token);
    else setError(t(res.error ?? "Dat lukte niet."));
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* geen klembord */
    }
  };

  return (
    <div className="p-5 pt-1">
      {!token ? (
        <>
          <p className="text-muted-foreground">{t("Maak een link die je kunt sturen via WhatsApp of mail. Wie de link heeft, kan het recept lezen, ook zonder account. Je notities blijven privé.")}</p>
          {error && <p className="mt-3 text-sm font-medium text-destructive">{error}</p>}
          <button onClick={create} disabled={busy} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60">
            <Link2 className="h-5 w-5" /> {busy ? t("Bezig…") : t("Maak deellink")}
          </button>
        </>
      ) : (
        <>
          <p className="text-muted-foreground">{t("Iedereen met deze link kan “{title}” lezen.", { title })}</p>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-background p-1.5 pl-3">
            <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={t("Deellink")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            <button onClick={copy} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-sm font-semibold transition hover:text-primary">
              {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />} {copied ? t("Gekopieerd") : t("Kopieer")}
            </button>
          </div>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <button
              onClick={() => navigator.share({ title, text: t("Lekker recept: {title}", { title }), url }).catch(() => {})}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover"
            >
              <Share2 className="h-5 w-5" /> {t("Delen via…")}
            </button>
          )}
          <button
            onClick={async () => {
              await handlers.onStopShare();
              setToken(null);
            }}
            className="mt-4 w-full text-center text-sm font-semibold text-muted-foreground hover:text-destructive"
          >
            {t("Stop met delen (link werkt dan niet meer)")}
          </button>
        </>
      )}
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const t = useT();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-deep/40 backdrop-blur-sm sm:items-center sm:p-5" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={spring}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-[28px] sm:pb-0"
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-border sm:hidden" />
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
          <h2 className="font-serif text-2xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label={t("Sluiten")} className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
