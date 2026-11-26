"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useT } from "@/components/I18nProvider";
import { ExternalLink } from "lucide-react";
import { SHOP, shopLink, type ShopItem } from "@/lib/winkel";
import { AankoopTabs } from "../AankoopTabs";

type Need = { id: string; name: string; recipes: { id: string; title: string }[] };

const KEY = "kookboek-keukenspullen-v1";
const spring = { type: "spring" as const, stiffness: 500, damping: 38 };

export function ToolsClient({ needs, hasRecipes }: { needs: Need[]; hasRecipes: boolean }) {
  const t = useT();
  const [have, setHave] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setHave(saved.filter((s) => typeof s === "string"));
    } catch {
      /* geen opslag */
    }
  }, []);

  const toggle = (id: string) => {
    const next = have.includes(id) ? have.filter((h) => h !== id) : [...have, id];
    setHave(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* geen opslag */
    }
  };

  const missing = needs.filter((n) => !have.includes(n.id));
  const got = needs.filter((n) => have.includes(n.id));

  return (
    <main className="mx-auto max-w-2xl px-5 pb-36 pt-10">
      <AankoopTabs />
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{t("Keukenspullen")}</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">{t("Alles om lekker te koken. Eerst wat jouw recepten nodig hebben, daarna alles per kopje.")}</p>

      <nav aria-label={t("Kopjes")} className="mt-5 flex flex-wrap gap-2">
        {[{ id: "recepten", name: "Voor jouw recepten" }, ...SHOP].map((c) => (
          <a key={c.id} href={`#${c.id}`} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium transition hover:border-primary/40 hover:text-primary">
            {t(c.name)}
          </a>
        ))}
      </nav>

      <section id="recepten" className="mt-8 scroll-mt-24 border-t-2 border-foreground pt-5" aria-labelledby="mist-kop">
        <h2 className="font-serif text-2xl font-bold">{t("Voor jouw recepten")}</h2>
        <p className="mt-1 max-w-xl text-muted-foreground">
          {hasRecipes
            ? t("Dit hebben je recepten nodig. Vink aan wat je al hebt, dan zie je wat je nog mist.")
            : t("Dit hoort in elke keuken. Bewaar recepten, dan zie je hier wat jouw recepten nodig hebben.")}
        </p>
        <h3 id="mist-kop" className="mt-4 text-sm font-semibold text-muted-foreground">
          {missing.length ? t("Nog niet in huis ({n})", { n: missing.length }) : t("Je hebt alles!")}
        </h3>
        <ul className="mt-3">
          <AnimatePresence initial={false}>
            {missing.map((n) => (
              <ToolRow key={n.id} need={n} checked={false} onToggle={() => toggle(n.id)} />
            ))}
          </AnimatePresence>
        </ul>
        {got.length > 0 && (
          <>
            <h3 className="mt-6 text-sm font-semibold text-muted-foreground">{t("Heb ik al ({n})", { n: got.length })}</h3>
            <ul className="mt-2">
              <AnimatePresence initial={false}>
                {got.map((n) => (
                  <ToolRow key={n.id} need={n} checked onToggle={() => toggle(n.id)} />
                ))}
              </AnimatePresence>
            </ul>
          </>
        )}
      </section>

      {SHOP.map((c) => (
        <section key={c.id} id={c.id} className="mt-10 scroll-mt-24 border-t-2 border-foreground pt-5" aria-labelledby={`kop-${c.id}`}>
          <h2 id={`kop-${c.id}`} className="font-serif text-2xl font-bold">{t(c.name)}</h2>
          <ul className="mt-2">
            {c.items.map((item) => (
              <ShopRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}

      {SHOP.some((c) => c.items.some((i) => shopLink(i))) && (
        <p className="mt-10 max-w-xl text-sm text-muted-foreground">{t("Staat er een winkellink bij, dan kan Kookboek een kleine vergoeding krijgen als je via die link iets koopt. Jij betaalt niks extra.")}</p>
      )}
    </main>
  );
}

function ToolRow({ need, checked, onToggle }: { need: Need; checked: boolean; onToggle: () => void }) {
  const t = useT();
  const shown = need.recipes.slice(0, 3);
  const more = need.recipes.length - shown.length;
  return (
    <motion.li layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="border-b border-border/60 last:border-0">
      <div className="flex items-start gap-3.5 py-3.5">
        <button onClick={onToggle} aria-pressed={checked} aria-label={t(checked ? "{name}: heb ik niet" : "{name}: heb ik al", { name: t(need.name) })} className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${checked ? "border-accent bg-accent" : "border-border bg-card hover:border-primary/40"}`}>
          <svg viewBox="0 0 12 12" className={`h-3.5 w-3.5 text-on-accent ${checked ? "" : "opacity-0"}`} aria-hidden="true">
            <path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="min-w-0">
          <p className={`text-[16px] font-semibold ${checked ? "text-muted-foreground" : ""}`}>{t(need.name)}</p>
          {need.recipes.length > 0 && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t(need.recipes.length === 1 ? "Nodig voor" : "Nodig voor {n} recepten:", { n: need.recipes.length })}{" "}
              {shown.map((r, i) => (
                <span key={r.id}>
                  {i > 0 && ", "}
                  <Link href={`/recepten/${r.id}`} className="underline decoration-border underline-offset-2 hover:text-primary">{r.title}</Link>
                </span>
              ))}
              {more > 0 && t(" en {n} meer", { n: more })}
            </p>
          )}
        </div>
      </div>
    </motion.li>
  );
}

function ShopRow({ item }: { item: ShopItem }) {
  const t = useT();
  const href = shopLink(item);
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border/60 py-3.5 last:border-0">
      <div className="min-w-0 max-w-md">
        <p className="text-[16px] font-semibold">{t(item.name)}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{t(item.tip)}</p>
      </div>
      {href && (
        <div className="shrink-0 text-right">
          <a href={href} target="_blank" rel="sponsored nofollow noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
            {item.shop ? t("Bekijk bij {shop}", { shop: item.shop }) : t("Bekijk in de winkel")} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <p className="mt-1 text-xs text-muted-foreground">{t("Advertentie")}</p>
        </div>
      )}
    </li>
  );
}
