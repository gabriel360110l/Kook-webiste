"use client";

import Link from "next/link";
import { useT } from "./I18nProvider";

export function Logo({ href = "/" }: { href?: string }) {
  const t = useT();
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label={t("Kookboek, naar de startpagina")}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-on-primary shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
          <path d="M6 17h12" />
        </svg>
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight">Kookboek</span>
    </Link>
  );
}
