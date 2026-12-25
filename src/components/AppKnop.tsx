import Link from "next/link";
import { ArrowDown, Clock3, Smartphone } from "lucide-react";
import { meldenOpen } from "@/lib/app-melding-data";
import { getT } from "@/lib/i18n-server";
import { APP_LINK } from "@/lib/site";

const VORM = "inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-tag px-4 sm:px-6 text-lg font-bold text-on-tag";

/**
 * De knop naar de app. Staat de app in Google Play, dan ga je daarheen. Tot die tijd brengt hij je naar het formulier
 * onderaan de startpagina, en kan dat ook nog niet, dan is het alleen een bericht.
 */
export async function AppKnop({ className = "" }: { className?: string }) {
  const t = await getT();
  if (APP_LINK)
    return (
      <a href={APP_LINK} className={`${VORM} transition hover:brightness-95 ${className}`}>
        <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" /> {t("Haal de app in Google Play")}
      </a>
    );
  if (await meldenOpen())
    return (
      <Link href="/#app" className={`${VORM} transition hover:brightness-95 ${className}`}>
        {t("Zeg me wanneer de app er is")} <ArrowDown className="h-5 w-5 shrink-0" aria-hidden="true" />
      </Link>
    );
  return (
    <p className={`${VORM} ${className}`}>
      <Clock3 className="h-5 w-5 shrink-0" aria-hidden="true" /> {t("Binnenkort in Google Play")}
    </p>
  );
}
