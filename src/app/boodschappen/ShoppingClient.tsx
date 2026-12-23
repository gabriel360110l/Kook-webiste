"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChefHat, Carrot, ChevronDown, Croissant, CupSoda, Drumstick, Leaf, Milk, Package, Plus, Share2, ShoppingBasket, Snowflake, Trash2, X, type LucideIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/RecipeView";
import { DatabaseNotice } from "@/components/DatabaseNotice";
import { prijsLijst, restjesBij, type RijPrijs } from "@/lib/budget/lijst";
import { PRIJS_DATUM } from "@/lib/budget/producten";
import { euro, maat, over, perStuk } from "@/lib/budget/reken";
import type { WinkelId } from "@/lib/budget/types";
import { bewaarWinkel, leesWinkel } from "@/lib/budget/voorkeuren";
import { formatQuantity } from "@/lib/recipe-parser";
import { AISLES, type ShoppingItem } from "@/lib/shopping";
import { findPack, formatAmount, leftovers, planPack, type PackPlan } from "@/lib/verpakking";
import { useLocale, useT, type T } from "@/components/I18nProvider";
import { AankoopTabs } from "./AankoopTabs";
import { WinkelPrijs } from "./WinkelPrijs";
import { addTypedItem, clearShopping, removeItem, setChecked } from "./actions";

const AISLE_ICONS: Record<string, LucideIcon> = {
  groente: Carrot,
  vlees: Drumstick,
  zuivel: Milk,
  brood: Croissant,
  voorraad: Package,
  kruiden: Leaf,
  diepvries: Snowflake,
  drinken: CupSoda,
  overig: ShoppingBasket,
};

function AisleIcon({ id }: { id: string }) {
  const Icon = AISLE_ICONS[id] ?? ShoppingBasket;
  return <Icon className="h-4 w-4 text-primary" aria-hidden="true" />;
}

const spring = { type: "spring" as const, stiffness: 500, damping: 38 };

export function ShoppingClient({ initial, missingTable }: { initial: ShoppingItem[]; missingTable: boolean }) {
  const t = useT();
  const locale = useLocale();
  const [winkel, setWinkel] = useState<WinkelId | null>(null);
  const [items, setItems] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [showDone, setShowDone] = useState(true);
  const [confirmAll, setConfirmAll] = useState(false);
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();

  const open = items.filter((i) => !i.checked);
  const done = items.filter((i) => i.checked);
  const groups = useMemo(
    () => AISLES.map((a) => ({ ...a, items: open.filter((i) => (AISLES.some((x) => x.id === i.aisle) ? i.aisle : "overig") === a.id) })).filter((g) => g.items.length),
    [open],
  );

  // De winkel staat op dit apparaat, dus de server kent hem niet.
  useEffect(() => setWinkel(leesWinkel()), []);
  const prijs = useMemo(() => (winkel ? prijsLijst(items, winkel) : null), [items, winkel]);
  const rest = useMemo(() => (prijs ? restjesBij(open, prijs) : leftovers(open)), [open, prijs]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    setError("");
    const res = await addTypedItem(value);
    if (res.item) setItems((list) => [...list, res.item!]);
    else {
      setError(t(res.error ?? "Toevoegen lukte niet."));
      setText(value);
    }
  };

  const toggle = (item: ShoppingItem) => {
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i)));
    startTransition(() => setChecked(item.id, !item.checked));
  };

  const remove = (item: ShoppingItem) => {
    setItems((list) => list.filter((i) => i.id !== item.id));
    startTransition(() => removeItem(item.id));
  };

  const share = async () => {
    const lines = groups.flatMap((g) => [`${g.emoji} ${t(g.label)}`, ...g.items.map((i) => `- ${label(i, t, prijs?.rijen.get(i.id))}`), ""]);
    const body = `${t("Boodschappen")}\n\n${lines.join("\n")}`.trim();
    try {
      if (navigator.share) await navigator.share({ title: t("Boodschappen"), text: body });
      else {
        await navigator.clipboard.writeText(body);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* gebruiker brak delen af */
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-5 pb-36 pt-10">
      <AankoopTabs />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[clamp(1.6rem,11vw,2.25rem)] font-semibold leading-tight tracking-tight sm:text-5xl">{t("Boodschappen")}</h1>
          <p className="mt-2 text-muted-foreground tabular-nums">
            {open.length ? t(open.length === 1 ? "Nog {n} ding te halen" : "Nog {n} dingen te halen", { n: open.length }) : t("Je hebt alles in huis")}
          </p>
        </div>
        {open.length > 0 && (
          <button onClick={share} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-[15px] font-semibold transition hover:border-primary/40 hover:text-primary">
            <Share2 className="h-4 w-4" /> {copied ? t("Gekopieerd!") : t("Delen")}
          </button>
        )}
      </div>

      {missingTable ? (
        <DatabaseNotice />
      ) : (
        <>
          {items.length > 0 && (
            <WinkelPrijs
              items={items}
              prijs={prijs}
              winkel={winkel}
              onWinkel={(w) => {
                setWinkel(w);
                bewaarWinkel(w);
              }}
            />
          )}
          <form onSubmit={add} className="sticky top-[72px] z-20 mt-6">
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-primary/5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t("Voeg iets toe, bijv. 2 pakken melk")}
                aria-label={t("Iets toevoegen aan je lijst")}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[16px] outline-none placeholder:text-muted-foreground/70"
              />
              <button type="submit" aria-label={t("Toevoegen")} className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-primary text-on-primary transition hover:bg-primary-hover active:scale-90 disabled:opacity-40" disabled={!text.trim()}>
                <Plus className="h-5 w-5" />
              </button>
            </div>
            {error && <p className="mt-2 text-sm font-medium text-destructive">{error}</p>}
          </form>

          {items.length === 0 ? (
            <Empty />
          ) : (
            <div className="mt-8 space-y-5">
              <AnimatePresence initial={false}>
                {groups.map((g) => (
                  <motion.section key={g.id} layout transition={spring} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} className="overflow-hidden rounded-3xl border border-border bg-card">
                    <h2 className="flex items-center gap-2 border-b border-border/70 bg-muted/40 px-5 py-3 text-sm font-semibold">
                      <AisleIcon id={g.id} /> {t(g.label)}
                      <span className="ml-auto rounded-full bg-card px-2 py-0.5 text-xs text-muted-foreground">{g.items.length}</span>
                    </h2>
                    <ul>
                      <AnimatePresence initial={false}>
                        {g.items.map((i) => (
                          <Row key={i.id} item={i} prijs={prijs?.rijen.get(i.id)} t={t} onToggle={() => toggle(i)} onRemove={() => remove(i)} />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </motion.section>
                ))}
              </AnimatePresence>

              {rest.length > 0 && <Restjes rest={rest} />}

              {done.length > 0 && (
                <motion.section layout transition={spring} className="rounded-3xl border border-dashed border-border bg-card/50">
                  <div className="flex items-center justify-between gap-3 px-5 py-3">
                    <button onClick={() => setShowDone((s) => !s)} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground" aria-expanded={showDone}>
                      <ShoppingBasket className="h-4 w-4" /> {t("In je mandje ({n})", { n: done.length })}
                      <ChevronDown className={`h-4 w-4 transition-transform ${showDone ? "rotate-180" : ""}`} />
                    </button>
                    <button
                      onClick={() => {
                        setItems((list) => list.filter((i) => !i.checked));
                        startTransition(() => clearShopping(true));
                      }}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      {t("Wis afgevinkt")}
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {showDone && (
                      <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <AnimatePresence initial={false}>
                          {done.map((i) => (
                            <Row key={i.id} item={i} prijs={prijs?.rijen.get(i.id)} t={t} onToggle={() => toggle(i)} onRemove={() => remove(i)} />
                          ))}
                        </AnimatePresence>
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </motion.section>
              )}

              {prijs && prijs.rijen.size > 0 && (
                <p className="text-[15px] text-muted-foreground">
                  {t("Prijzen zijn een schatting van {datum}, uit een open prijslijst. In de winkel kan het anders zijn.", {
                    datum: new Date(`${PRIJS_DATUM}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", year: "numeric" }),
                  })}
                </p>
              )}

              <div className="flex justify-center pt-2">
                <button onClick={() => setConfirmAll(true)} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-4 w-4" /> {t("Hele lijst leegmaken")}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {confirmAll && (
          <ConfirmDialog
            title={t("Lijst leegmaken?")}
            text={t("Alles op je boodschappenlijst wordt verwijderd.")}
            confirm={t("Leegmaken")}
            onCancel={() => setConfirmAll(false)}
            onConfirm={async () => {
              setItems([]);
              setConfirmAll(false);
              await clearShopping(false);
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function label(i: ShoppingItem, t: T, prijs?: RijPrijs) {
  const q = formatQuantity(i.quantity);
  const text = [q, i.unit, i.name].filter(Boolean).join(" ");
  if (prijs) {
    const koop = koopText(i, prijs, t);
    return koop ? `${text} (${koop})` : text;
  }
  const plan = planPack(i.name, i.quantity, i.unit);
  return plan ? `${text} (${buyText(plan, t)})` : text;
}

/** "Koop 1 pak van 500 g" */
function buyText(plan: PackPlan, t: T) {
  return t("koop {n} {word} van {size}", { n: plan.count, word: t(plan.word), size: formatAmount(plan.size, plan.base, t) });
}

/** Hetzelfde, maar dan met de verpakking van de gekozen winkel. Leeg bij losse stuks. */
function koopText(i: ShoppingItem, { regel, bij }: RijPrijs, t: T) {
  if (bij) return t("zit al bij {name}", { name: bij });
  const { product, aantal, inhoud } = regel;
  if (perStuk(product)) return "";
  const pak = findPack(i.name);
  const size = maat(inhoud, product.id);
  if (!pak) return aantal === 1 ? t("koop {size}", { size }) : t("koop {n} x {size}", { n: aantal, size });
  const word = t(aantal === 1 ? pak.one : pak.many);
  // Eieren en wraps tel je, die weeg je niet.
  return pak.base === "stuk" ? t("koop {n} {word}", { n: aantal, word }) : t("koop {n} {word} van {size}", { n: aantal, word, size });
}

/** Houdt een getal en zijn maat op dezelfde regel: "500 g". */
const samen = (s: string) => s.replace(/(\d) (?=\p{L})/gu, "$1\u00a0");

function Row({ item, prijs, t, onToggle, onRemove }: { item: ShoppingItem; prijs?: RijPrijs; t: T; onToggle: () => void; onRemove: () => void }) {
  const q = formatQuantity(item.quantity);
  const plan = prijs ? null : planPack(item.name, item.quantity, item.unit);
  const koop = prijs ? koopText(item, prijs, t) : plan ? buyText(plan, t) : "";
  const blijft = prijs ? !prijs.bij && over(prijs.regel) : plan && plan.leftover > 0 && formatAmount(plan.leftover, plan.base, t);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={spring}
      className="group border-b border-border/60 last:border-0"
    >
      <div className="flex items-center gap-1 pr-2">
        <button onClick={onToggle} aria-pressed={item.checked} className="flex min-w-0 flex-1 items-center gap-3.5 py-3.5 pl-[clamp(0.5rem,5vw,1.25rem)] pr-1 text-left">
          <motion.span
            initial={false}
            animate={{ scale: item.checked ? [1, 1.2, 1] : 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${item.checked ? "border-accent bg-accent" : "border-border bg-card group-hover:border-primary/40"}`}
          >
            <motion.svg viewBox="0 0 12 12" className="h-3.5 w-3.5 text-on-accent">
              <motion.path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: item.checked ? 1 : 0 }} transition={{ duration: 0.2 }} />
            </motion.svg>
          </motion.span>
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <span className={`flex flex-wrap justify-between gap-x-3 text-[17px] leading-snug transition-colors ${item.checked ? "text-muted-foreground" : ""}`}>
              <span className={`min-w-0 flex-1 basis-20 ${item.checked ? "line-through decoration-accent/50" : ""}`}>
                {(q || item.unit) && <b className="font-semibold tabular-nums">{[q, item.unit].filter(Boolean).join(" ")} </b>}
                {item.name}
              </span>
              {prijs && !prijs.bij && <span className={`shrink-0 tabular-nums ${item.checked ? "" : "font-semibold"}`}>€&nbsp;{euro(prijs.regel.prijs)}</span>}
            </span>
            {koop && !item.checked && (
              <span className="mt-0.5 block text-[15px] text-muted-foreground">
                <span className="font-semibold text-foreground/80">{samen(koop)}</span>
                {blijft && <>{", "}{samen(t("{amount} blijft over", { amount: blijft }))}</>}
              </span>
            )}
            {item.recipe_title && <span className="mt-0.5 block truncate text-sm text-muted-foreground">{t("voor {title}", { title: item.recipe_title })}</span>}
          </span>
        </button>
        <button onClick={onRemove} aria-label={t("{name} verwijderen", { name: item.name })} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.li>
  );
}

function Restjes({ rest }: { rest: ReturnType<typeof leftovers> }) {
  const t = useT();
  const fresh = rest.filter((r) => r.fresh);
  const kast = rest.filter((r) => !r.fresh);
  const met = (fresh.length ? fresh : rest).map((r) => t(r.product)).join(",");
  return (
    <motion.section layout transition={spring} className="border-t-2 border-foreground pt-5" aria-labelledby="restjes-kop">
      <h2 id="restjes-kop" className="font-serif text-2xl font-bold">{t("Wat je overhoudt")}</h2>
      <p className="mt-1 max-w-xl text-muted-foreground">{t("Je koopt hele verpakkingen, dus er blijft wat over. Zo maak je het op.")}</p>
      {fresh.length > 0 && (
        <ul className="mt-4 space-y-3">
          {fresh.map((r) => (
            <li key={r.product}>
              <p className="font-semibold">
                <span className="tabular-nums">{r.base === "stuk" ? r.amount : formatAmount(r.amount, r.base, t)}</span> {t(r.product)}
              </p>
              <p className="text-sm text-muted-foreground">{t(r.tip)}</p>
            </li>
          ))}
        </ul>
      )}
      {kast.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("Blijft lang goed: {list}.", { list: kast.map((r) => `${r.base === "stuk" ? r.amount : formatAmount(r.amount, r.base, t)} ${t(r.product)}`).join(", ") })}
        </p>
      )}
      <Link href={`/recepten/in-huis?met=${encodeURIComponent(met)}`} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
        <ChefHat className="h-4 w-4" aria-hidden="true" /> {t("Recepten met je restjes")}
      </Link>
    </motion.section>
  );
}

function Empty() {
  const t = useT();
  return (
    <section className="mt-10 max-w-xl border-t-2 border-foreground pt-6">
      <h2 className="font-serif text-3xl font-bold">{t("Je lijst is leeg.")}</h2>
      <p className="mt-2 text-muted-foreground">{t("Typ hierboven wat je nodig hebt. Of zet in één tik alle ingrediënten van een recept of van je hele weekmenu op je lijst.")}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/recepten" className="rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">{t("Naar mijn recepten")}</Link>
        <Link href="/weekmenu" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 font-semibold transition hover:bg-muted">
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> {t("Naar weekmenu")}
        </Link>
      </div>
    </section>
  );
}
