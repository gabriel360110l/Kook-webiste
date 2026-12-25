"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen, CalendarDays, Compass, House, Info, Search, ShoppingBasket, Smartphone, type LucideIcon } from "lucide-react";
import { useT } from "./I18nProvider";

type Item = { href: string; label: string; short: string; icon: LucideIcon };

/** "Wat kan ik maken?" staat op de startpagina: vijf knoppen is genoeg voor een telefoon. */
const ITEMS: Item[] = [
  { href: "/", label: "Thuis", short: "Thuis", icon: House },
  { href: "/recepten", label: "Recepten", short: "Recepten", icon: BookOpen },
  { href: "/recepten/ontdek", label: "Ontdek", short: "Ontdek", icon: Compass },
  { href: "/weekmenu", label: "Weekmenu", short: "Weekmenu", icon: CalendarDays },
  { href: "/boodschappen", label: "Aankoop", short: "Aankoop", icon: ShoppingBasket },
];

/** Zonder account: de app en de recepten. Je week plannen hoort bij de app en staat daarom niet in dit menu. */
const GAST: Item[] = [
  { href: "/", label: "De app", short: "De app", icon: Smartphone },
  { href: "/recepten/ontdek", label: "Recepten", short: "Recepten", icon: BookOpen },
  { href: "/zoeken", label: "Zoeken", short: "Zoeken", icon: Search },
  { href: "/over", label: "Over", short: "Over", icon: Info },
];

function activeHref(path: string, items: Item[]) {
  // Langste link die past wint ("/recepten/in-huis" boven "/recepten").
  return items.map((i) => i.href)
    .filter((h) => path === h || (h !== "/" && path.startsWith(`${h}/`)))
    .sort((a, b) => b.length - a.length)[0];
}

function Badge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      className="absolute -right-1.5 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-on-primary tabular-nums">
      {count > 99 ? "99+" : count}
    </motion.span>
  );
}

/** Menu in de kop (computer). */
export function DesktopNav({ shoppingCount = 0, gast = false }: { shoppingCount?: number; gast?: boolean }) {
  const items = gast ? GAST.slice(1, 3) : ITEMS;
  const active = activeHref(usePathname(), items);
  const t = useT();
  return (
    <div className="hidden items-center gap-1 md:flex">
      {items.map((i) => {
        const on = active === i.href;
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={`relative rounded-lg px-3 py-2 transition-colors ${on ? "text-primary" : "hover:bg-muted"}`}>
            {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-primary/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">
              {t(i.label)}
              {i.href === "/boodschappen" && shoppingCount > 0 && <motion.span key={shoppingCount} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="ml-1.5 inline-block rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-bold text-on-primary tabular-nums">{shoppingCount}</motion.span>}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Balk onderin (telefoon). */
export function MobileTabBar({ shoppingCount = 0, gast = false }: { shoppingCount?: number; gast?: boolean }) {
  const items = gast ? GAST : ITEMS;
  const active = activeHref(usePathname(), items);
  const t = useT();
  return (
    <nav aria-label={t("Hoofdmenu")} className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="mx-auto grid max-w-md auto-cols-fr grid-flow-col">
        {items.map((i) => {
          const on = active === i.href;
          return (
            <li key={i.href}>
              <Link href={i.href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 py-2 text-[13px] font-semibold transition-colors ${on ? "text-primary" : "text-muted-foreground"}`}>
                <span className="relative grid h-8 w-12 place-items-center">
                  {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-primary/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <i.icon className="relative h-5 w-5" />
                  {i.href === "/boodschappen" && <Badge count={shoppingCount} />}
                </span>
                {t(i.short)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
