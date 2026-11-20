import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Gebruiksvoorwaarden");

export default function TermsPage() {
  return (
    <LegalPage title="Gebruiksvoorwaarden" updated={SITE.legalUpdated}>
      <p>Fijn dat je Kookboek gebruikt. Door een account te maken ga je akkoord met deze voorwaarden.</p>

      <h2>1. De dienst</h2>
      <p>Kookboek is een gratis website om je eigen recepten te bewaren. We doen ons best om de site goed te laten werken, maar kunnen niet beloven dat hij altijd beschikbaar is.</p>

      <h2>2. Je account</h2>
      <ul>
        <li>Houd je wachtwoord geheim. Je bent zelf verantwoordelijk voor wat er met je account gebeurt.</li>
        <li>Ben je jonger dan 16? Dan heb je toestemming van je ouder of verzorger nodig.</li>
        <li>Je kunt je account altijd zelf verwijderen via <Link href="/account">Account en privacy</Link>.</li>
      </ul>

      <h2>3. Jouw recepten</h2>
      <ul>
        <li>Wat je zelf schrijft, blijft van jou.</li>
        <li>Recepten die je via een link of TikTok bewaart, zijn alleen voor eigen gebruik. De originele tekst, foto&apos;s en video&apos;s blijven van de maker. We tonen daarom altijd de bron.</li>
        <li>Zet geen inhoud op de site die illegaal is of rechten van anderen schendt.</li>
      </ul>

      <h2>4. Aansprakelijkheid</h2>
      <p>Recepten worden gebruikt op eigen risico. Let zelf op allergieën, houdbaarheid en hygiëne. We zijn niet aansprakelijk voor schade door het gebruik van de site, behalve als de wet dat verplicht.</p>

      <h2>5. Wijzigingen</h2>
      <p>We kunnen deze voorwaarden aanpassen. Bij grote wijzigingen laten we het je weten.</p>

      <h2>6. Contact en recht</h2>
      <p>Vragen? Mail naar {SITE.contactEmail}. Op deze voorwaarden is Nederlands recht van toepassing.</p>
    </LegalPage>
  );
}
