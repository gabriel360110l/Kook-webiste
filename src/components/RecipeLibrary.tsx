"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { CircleCheck, Folder, FolderPlus } from "lucide-react";
import { intlLocale, type Locale, type T } from "@/lib/i18n";
import { useT } from "./I18nProvider";
import { useToast } from "./Toast";

export interface LibraryHandlers {
  cookedCount: number;
  lastCookedAt: string | null;
  folders: { id: string; name: string }[] | null;
  inFolders: string[];
  onCooked: (cooked: boolean) => Promise<{ count?: number; last?: string | null; error?: string }>;
  onFolder: (folderId: string, inside: boolean) => Promise<{ error?: string }>;
  onCreateFolder: (name: string) => Promise<{ id?: string; name?: string; error?: string }>;
}

export function cookedText(count: number, last: string | null, t: T, locale: Locale) {
  const when = last ? new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" }).format(new Date(last)) : "";
  if (count === 1) return when ? t("Je hebt dit 1 keer gemaakt, laatst op {when}.", { when }) : t("Je hebt dit 1 keer gemaakt.");
  return when ? t("Je hebt dit {n} keer gemaakt, laatst op {when}.", { n: count, when }) : t("Je hebt dit {n} keer gemaakt.", { n: count });
}

/** Het vinkje "Gemaakt" naast de soort (koken/bakken). */
export function CookedToggle({ count, onToggle }: { count: number; onToggle: () => void }) {
  const t = useT();
  const on = count > 0;
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={onToggle}
      aria-pressed={on}
      title={on ? t("Tik om 'Gemaakt' weer uit te zetten") : t("Vink aan als je dit hebt gemaakt")}
      className={`no-print inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${on ? "border-accent bg-accent text-on-accent" : "border-border bg-card text-muted-foreground hover:border-accent/50 hover:text-accent"}`}
    >
      <motion.span key={String(on)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }} className="inline-flex">
        <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
      </motion.span>
      {on ? (count > 1 ? t("{n}× gemaakt", { n: count }) : t("Gemaakt")) : t("Gemaakt?")}
    </motion.button>
  );
}

/** Inhoud van het venster "In map": vinkjes per map en een nieuwe map maken. */
export function FolderPicker({ handlers, inFolders, setInFolders }: { handlers: LibraryHandlers; inFolders: string[]; setInFolders: (ids: string[]) => void }) {
  const toast = useToast();
  const t = useT();
  const [folders, setFolders] = useState(handlers.folders ?? []);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (handlers.folders === null) {
    return <p className="p-5 pt-1 text-muted-foreground">{t("Mappen werken pas na de database-update.")}</p>;
  }

  const toggle = async (id: string) => {
    const inside = !inFolders.includes(id);
    const before = inFolders;
    setInFolders(inside ? [...inFolders, id] : inFolders.filter((x) => x !== id));
    const res = await handlers.onFolder(id, inside);
    if (res.error) {
      setInFolders(before);
      toast({ text: t(res.error) });
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    const res = await handlers.onCreateFolder(name);
    if (res.error || !res.id) {
      setBusy(false);
      return setError(t(res.error ?? "Map maken lukte niet."));
    }
    const folder = { id: res.id, name: res.name ?? name.trim() };
    setFolders((f) => [...f, folder]);
    setName("");
    const added = await handlers.onFolder(folder.id, true);
    setBusy(false);
    if (!added.error) setInFolders([...inFolders, folder.id]);
  };

  return (
    <div className="p-5 pt-1">
      {folders.length === 0 ? (
        <p className="text-muted-foreground">{t("Je hebt nog geen mappen. Maak er hieronder een, dan staat dit recept er meteen in.")}</p>
      ) : (
        <ul className="max-h-[45vh] space-y-1 overflow-y-auto">
          {folders.map((f) => {
            const on = inFolders.includes(f.id);
            return (
              <li key={f.id}>
                <button onClick={() => toggle(f.id)} aria-pressed={on} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${on ? "bg-primary/10" : "hover:bg-muted"}`}>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition-colors ${on ? "border-primary bg-primary" : "border-border bg-card"}`}>
                    <motion.svg viewBox="0 0 12 12" className="h-3.5 w-3.5 text-on-primary">
                      <motion.path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.2 }} />
                    </motion.svg>
                  </span>
                  <Folder className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className={`min-w-0 flex-1 truncate ${on ? "font-semibold" : ""}`}>{f.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={create} className="mt-4 border-t border-border pt-4">
        <label htmlFor="nieuwe-map" className="text-sm font-semibold">{t("Nieuwe map")}</label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="nieuwe-map"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Bijvoorbeeld: Pasta")}
            className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          <button disabled={busy || !name.trim()} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-50">
            <FolderPlus className="h-4 w-4" aria-hidden="true" /> {busy ? t("Bezig…") : t("Maak")}
          </button>
        </div>
        {error && <p className="mt-2 text-sm font-medium text-destructive">{error}</p>}
      </form>
    </div>
  );
}

/** De vraag na het koken. Nooit automatisch aanvinken: jij kiest. */
export function CookedQuestion({ count, onYes, onNo }: { count: number; onYes: () => Promise<void>; onNo: () => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <div className="p-5 pt-1">
      <p className="text-muted-foreground">
        {count > 0
          ? t(count === 1 ? "Weer gemaakt? Je hebt dit al 1 keer gemaakt. We tellen er één bij." : "Weer gemaakt? Je hebt dit al {n} keer gemaakt. We tellen er één bij.", { n: count })
          : t("Dan zetten we het in je map Gemaakt. Zo zie je later wat je al eens hebt gekookt.")}
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          autoFocus
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onYes();
          }}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-60"
        >
          <CircleCheck className="h-5 w-5" aria-hidden="true" /> {busy ? t("Bezig…") : t("Ja, ik heb het gemaakt")}
        </button>
        <button onClick={onNo} className="flex-1 rounded-xl border border-border px-4 py-3 font-semibold transition hover:bg-muted">
          {t("Nee, ik keek alleen")}
        </button>
      </div>
    </div>
  );
}
