"use client";

import { useT } from "./I18nProvider";

/** Wordt getoond zolang de database-update voor deze functie nog niet is uitgevoerd. */
export function DatabaseNotice() {
  const t = useT();
  return (
    <div className="mt-8 rounded-3xl border border-secondary/30 bg-secondary/5 p-6">
      <p className="font-serif text-2xl font-semibold">{t("Nog één stapje")}</p>
      <p className="mt-2 leading-relaxed text-muted-foreground">
        {t("Deze functie is nieuw. De database moet nog bijgewerkt worden met het bestand")} <code className="rounded bg-muted px-1.5 py-0.5 text-sm">kookboek-database-update.sql</code>.{" "}
        {t("Plak het in Supabase bij SQL Editor en klik op Run. Daarna werkt alles.")}
      </p>
    </div>
  );
}
