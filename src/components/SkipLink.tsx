"use client";

import { useT } from "./I18nProvider";

/** Eerste tab op elke pagina: sla het menu over en ga naar de inhoud. */
export function SkipLink() {
  const t = useT();
  return (
    <a
      href="#inhoud"
      onClick={(e) => {
        const main = document.querySelector("main");
        if (!main) return;
        e.preventDefault();
        main.setAttribute("tabindex", "-1");
        main.focus();
        main.scrollIntoView();
      }}
      className="sr-only z-[200] rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      {t("Naar de inhoud")}
    </a>
  );
}
