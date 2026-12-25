"use client";

import Link from "next/link";
import { useT } from "./I18nProvider";

export function Logo({ href = "/" }: { href?: string }) {
  const t = useT();
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label={t("Bietje, naar de startpagina")}>
      <img src="/app/bietje.webp" alt="" width={40} height={40} className="h-10 w-10 rounded-xl transition-transform duration-300 group-hover:-rotate-6" />
      <span className="font-serif text-2xl">Bietje</span>
    </Link>
  );
}
