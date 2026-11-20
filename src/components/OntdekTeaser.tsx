import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import type { T } from "@/lib/i18n";
import { ONTDEK } from "@/lib/ontdek";

/** Een handvol recepten uit Ontdek, elke dag andere, zodat je ziet dat ze er zijn. */
export function OntdekTeaser({ t, count = 6 }: { t: T; count?: number }) {
  const day = Math.floor(Date.now() / 86_400_000);
  const step = Math.floor(ONTDEK.length / count);
  const picks = Array.from({ length: count }, (_, i) => ONTDEK[(day * 7 + i * step) % ONTDEK.length]);
  return (
    <section aria-labelledby="ontdek-teaser" className="mt-10 border-t-2 border-foreground pt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="ontdek-teaser" className="flex items-center gap-2 font-serif text-2xl font-bold">
            <Compass className="h-6 w-6 text-primary" aria-hidden="true" /> {t("Ontdek {n} recepten uit de hele wereld", { n: ONTDEK.length })}
          </h2>
          <p className="mt-1 text-muted-foreground">{t("Uit Azië, het Midden-Oosten, Europa en Amerika. Allemaal in het Nederlands.")}</p>
        </div>
        <Link href="/recepten/ontdek" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
          {t("Bekijk alle {n}", { n: ONTDEK.length })} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((r) => (
          <li key={r.slug} className="border-b border-border">
            <Link href={`/recepten/ontdek/${r.slug}`} className="group flex items-baseline justify-between gap-3 py-3">
              <span className="font-semibold transition-colors group-hover:text-primary">{r.title}</span>
              <span className="shrink-0 text-sm text-muted-foreground">{r.country}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
