"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CookingPot, ShoppingBasket } from "lucide-react";
import { useT } from "@/components/I18nProvider";

const TABS = [
  { href: "/boodschappen", label: "Boodschappen", icon: ShoppingBasket },
  { href: "/boodschappen/keukenspullen", label: "Keukenspullen", icon: CookingPot },
];

/** Twee delen onder "Aankoop": wat je moet kopen voor het eten, en spullen voor in de keuken. */
export function AankoopTabs() {
  const t = useT();
  const path = usePathname();
  return (
    <nav aria-label={t("Aankoop")} className="mb-6 inline-flex flex-wrap rounded-xl border border-border bg-card p-1">
      {TABS.map((tab) => {
        const active = path === tab.href;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3.5 text-[15px] font-semibold transition ${active ? "bg-primary text-on-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" /> {t(tab.label)}
          </Link>
        );
      })}
    </nav>
  );
}
