"use client";

import { useState } from "react";
import { useT } from "@/components/I18nProvider";

/** "Best beoordeeld" en "Nieuw" van andere koks. Nieuw krijgt zo ook een kans (niet alleen de toppers). */
export function CommunityTabs({ best, nieuw }: { best: React.ReactNode | null; nieuw: React.ReactNode }) {
  const t = useT();
  const [tab, setTab] = useState<"best" | "nieuw">(best ? "best" : "nieuw");
  return (
    <section aria-labelledby="koks-kop" className="mt-10 border-t-2 border-foreground pt-5">
      <h2 id="koks-kop" className="font-serif text-2xl font-semibold">{t("Van andere koks")}</h2>
      <p className="mt-1 max-w-xl text-muted-foreground">{t("Recepten die mensen zelf hebben geschreven en openbaar hebben gemaakt.")}</p>
      {best && (
        <div className="mt-4 flex gap-2" role="group" aria-label={t("Volgorde")}>
          {(
            [
              ["best", t("Best beoordeeld")],
              ["nieuw", t("Nieuw")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${tab === id ? "border-primary bg-primary text-on-primary" : "border-border hover:bg-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-5">{tab === "best" && best ? best : nieuw}</div>
    </section>
  );
}
