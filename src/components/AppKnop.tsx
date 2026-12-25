import { Clock3, Smartphone } from "lucide-react";
import { getT } from "@/lib/i18n-server";
import { APP_LINK } from "@/lib/site";

/** De knop naar de app. Zolang de app niet te downloaden is, is het geen knop maar een bericht. */
export async function AppKnop({ className = "" }: { className?: string }) {
  const t = await getT();
  if (!APP_LINK)
    return (
      <p className={`inline-flex min-h-14 items-center justify-center gap-2.5 rounded-xl bg-tag px-6 text-lg font-bold text-on-tag ${className}`}>
        <Clock3 className="h-5 w-5 shrink-0" aria-hidden="true" /> {t("Binnenkort in Google Play")}
      </p>
    );
  return (
    <a href={APP_LINK} className={`inline-flex min-h-14 items-center justify-center gap-2.5 rounded-xl bg-tag px-6 text-lg font-bold text-on-tag transition hover:brightness-95 ${className}`}>
      <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" /> {t("Haal de app in Google Play")}
    </a>
  );
}
