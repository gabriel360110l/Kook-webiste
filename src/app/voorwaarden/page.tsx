import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Gebruiksvoorwaarden", "/voorwaarden");

export default function TermsPage() {
  return (
    <LegalPage title="Gebruiksvoorwaarden" updated={SITE.legalUpdated}>
      <p>Fijn dat je Bietje gebruikt. Door een account te maken ga je akkoord met deze voorwaarden.</p>

      <h2>1. De dienst</h2>
      <p>Deze website heette eerst Kookboek en heet nu Bietje, net als de app. Het is een gratis website om je eigen recepten te bewaren. We doen ons best om de site goed te laten werken, maar kunnen niet beloven dat hij altijd beschikbaar is.</p>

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
        <li>In Zoeken tonen we van bewaarde links alleen de naam, de bron en een link naar het origineel, anoniem. Zo krijgt de maker zelf de bezoekers.</li>
        <li>Zet geen inhoud op de site die illegaal is of rechten van anderen schendt.</li>
        <li>Je recepten zijn privé, tot je er zelf één openbaar maakt.</li>
      </ul>

      <h2 id="openbaar">4. Openbare recepten</h2>
      <p>Je kunt eigen recepten openbaar maken. Daarvoor gelden deze regels:</p>
      <ul>
        <li>Je bent 16 jaar of ouder.</li>
        <li>Je maakt alleen recepten openbaar die je zelf hebt geschreven, met je eigen foto&apos;s. Recepten van een link of TikTok kunnen niet openbaar.</li>
        <li>Geen scheldwoorden, haat, reclame, spam of persoonlijke gegevens van anderen.</li>
        <li>Geen gevaarlijke recepten, bijvoorbeeld met giftige planten of paddenstoelen of onveilige bewaartips.</li>
        <li>Je geeft ons toestemming om je openbare recepten op Bietje te tonen, zolang ze openbaar zijn. Ze blijven van jou.</li>
        <li>Je kunt een recept altijd weer privé maken of verwijderen.</li>
        <li>Een review gaat over het recept: eerlijk, zonder scheldwoorden, links of reclame. Geen reviews op je eigen recepten of voor vrienden die je erom vragen.</li>
        <li>De maker van een recept mag één keer kort antwoorden op een review.</li>
      </ul>

      <h2>5. Melden en verwijderen</h2>
      <ul>
        <li>Zie je iets dat niet klopt? Gebruik de knop &ldquo;Melden&rdquo; bij het recept, profiel of de review, of mail naar {SITE.contactEmail}.</li>
        <li>Na meerdere meldingen kan een recept vanzelf tijdelijk verborgen worden, tot de beheerder ernaar kijkt.</li>
        <li>We mogen openbare inhoud verbergen die tegen deze regels ingaat. Bij herhaling kunnen we je account blokkeren voor openbare recepten. Je ziet altijd de reden.</li>
        <li>Ben je het niet eens met een beslissing? Mail ons, dan kijken we er opnieuw naar.</li>
      </ul>

      <h2>6. Aansprakelijkheid</h2>
      <p>Recepten worden gebruikt op eigen risico. Let zelf op allergieën, houdbaarheid en hygiëne. We zijn niet aansprakelijk voor schade door het gebruik van de site, behalve als de wet dat verplicht.</p>

      <h2>7. Wijzigingen</h2>
      <p>We kunnen deze voorwaarden aanpassen. Bij grote wijzigingen laten we het je weten.</p>

      <h2>8. Contact en recht</h2>
      <p>Vragen? Mail naar {SITE.contactEmail}. Op deze voorwaarden is Nederlands recht van toepassing.</p>
    </LegalPage>
  );
}
