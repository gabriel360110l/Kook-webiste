"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { heeftSessie, veiligPad, vraagtAccount } from "@/lib/toegang";
import { Bietje } from "./bietje/Bietje";
import { useT } from "./I18nProvider";

/**
 * Pop-up voor bezoekers zonder account. Komt als je op een recept of iets persoonlijks klikt, en bij knoppen
 * in een vak met `data-inloggen`. Een melding of een venster (`role="dialog"`) daarbinnen blijft vrij.
 *
 * Alleen klikken worden tegengehouden. Wie via Google of een gedeelde link binnenkomt, kan die ene pagina gewoon
 * lezen; anders verdwijnen de recepten uit Google.
 */
export function InlogPoort() {
  const t = useT();
  const venster = useRef<HTMLDialogElement>(null);
  const [naar, setNaar] = useState<string | null>(null);

  useEffect(() => {
    const klik = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || heeftSessie(document.cookie)) return;
      const link = e.target.closest("a");
      let doel: string | null = null;
      if (link) {
        if (link.origin === location.origin && vraagtAccount(link.pathname)) doel = link.pathname + link.search;
      } else if (e.target.closest("button") && e.target.closest("[data-inloggen], [data-vrij], dialog, [role=dialog]")?.hasAttribute("data-inloggen")) {
        doel = location.pathname + location.search;
      }
      if (!doel) return;
      // Op `window`, dus voordat Next.js de link of de knop zelf ziet.
      e.preventDefault();
      e.stopPropagation();
      setNaar(veiligPad(doel));
      venster.current?.showModal();
    };
    window.addEventListener("click", klik, true);
    return () => window.removeEventListener("click", klik, true);
  }, []);

  const sluit = () => venster.current?.close();
  const verder = `?next=${encodeURIComponent(naar ?? "/recepten")}`;
  return (
    <dialog
      ref={venster}
      aria-labelledby="poort-kop"
      onClose={() => setNaar(null)}
      onClick={(e) => e.target === e.currentTarget && sluit()}
      className="no-print m-auto w-full max-w-md overflow-visible bg-transparent p-0 text-foreground backdrop:bg-ink-deep/60 max-sm:mb-0 max-sm:max-w-none"
    >
      {naar && (
        <div className="relative max-h-[92dvh] overflow-y-auto rounded-t-[28px] bg-card px-6 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-7 text-center sm:rounded-[28px] sm:px-8">
          <button type="button" onClick={sluit} aria-label={t("Sluiten")} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted">
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="mx-auto w-28"><Bietje houding="zwaai" /></div>
          <h2 id="poort-kop" className="mt-2 font-serif text-3xl leading-tight">{t("Kook je mee?")}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{t("Met een gratis account open je alle recepten, bewaar je ze en kook je stap voor stap. Je account werkt ook in de app.")}</p>
          <Link href={`/registreren${verder}`} onClick={sluit} className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-primary px-6 text-lg font-bold text-on-primary transition hover:bg-primary-hover">{t("Maak gratis een account")}</Link>
          <Link href={`/inloggen${verder}`} onClick={sluit} className="mt-3 flex min-h-14 items-center justify-center rounded-xl bg-muted px-6 text-lg font-bold text-primary transition hover:brightness-95">{t("Ik heb al een account")}</Link>
        </div>
      )}
    </dialog>
  );
}
