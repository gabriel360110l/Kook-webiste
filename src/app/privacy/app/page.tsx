import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Privacyverklaring van de Bietje-app", "/privacy/app");

/**
 * Het webadres dat Google Play vraagt. Volgt de privacytekst in de app (kook_app, src/app/privacy.tsx):
 * verandert die, pas dan ook deze pagina en `SITE.appPrivacyVan` aan.
 */
export default function AppPrivacyPage() {
  return (
    <LegalPage title="Privacyverklaring van de Bietje-app" updated={SITE.appPrivacyVan}>
      <p>
        Deze tekst gaat over Bietje, de app voor Android. Voor de website is er een <Link href="/privacy">eigen privacyverklaring</Link>.
      </p>
      <p>
        In het kort: wat je invult, blijft op je telefoon. Alleen als je een account maakt, bewaren wij je eigen recepten. Je vrienden zien
        alleen de recepten die jij met ze deelt. We verkopen niets, tonen geen reclame en volgen je niet.
      </p>

      <h2>Wie is verantwoordelijk?</h2>
      <p>
        {SITE.owner}, de maker van Bietje. Vragen? Mail naar <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
      </p>

      <h2>Wat blijft op je telefoon</h2>
      <ul>
        <li>Je winkel, budget, kookdagen en aantal personen.</li>
        <li>Wat je eet en waar je niet tegen kunt.</li>
        <li>Je week, boodschappenlijst, koelkast, timers en seintjes.</li>
      </ul>
      <p>
        Wij kunnen dit niet zien. Laat je Google een back-up van je telefoon maken, dan kan dit daar ook in zitten. Dat regel je bij de
        instellingen van je telefoon.
      </p>

      <h2>Wat we bewaren als je een account maakt</h2>
      <ul>
        <li>Je e-mailadres en je wachtwoord, versleuteld, zodat je kunt inloggen.</li>
        <li>Je eigen recepten met notities en links, zodat je ze ook op de website hebt.</li>
        <li>Je IP-adres en het tijdstip, in de logboeken van onze server. Dat is voor de beveiliging en om storingen op te lossen.</li>
      </ul>
      <p>
        De eerste twee hebben we nodig om je account te laten werken (uitvoering van de overeenkomst). Voor de logboeken hebben we een
        gerechtvaardigd belang.
      </p>
      <p>
        Het is hetzelfde account als op deze website. Links die je bewaart, tellen anoniem mee in <Link href="/zoeken">Zoeken</Link>. Niemand
        ziet wie een link heeft bewaard. Je zet dit uit bij <Link href="/account">Account en privacy</Link>.
      </p>

      <h2>Als je vrienden toevoegt</h2>
      <p>
        Dan bewaren we de naam die je kiest, wie je vrienden zijn, wie je hebt gevraagd of geblokkeerd, en welke recepten je deelt. Wie je
        naam precies weet, kan je vragen om vrienden te worden. Je naam is dezelfde als op de website. Daar hoort een profielpagina bij, met
        alleen je naam en wat je daar zelf openbaar zet.
      </p>
      <p>
        Van een recept dat je deelt, zien je vrienden alles behalve je notities. Je e-mailadres zien ze nooit. Stop je met delen, dan zien ze
        het niet meer. Heeft een vriend het al bewaard, dan houdt die zijn eigen kopie.
      </p>
      <p>
        Meld je een recept of een persoon, dan bewaren we wat je meldt en waarom. Wij bekijken dat. De ander hoort niet wie het meldde.
      </p>

      <h2>Wie er nog meer iets krijgt</h2>
      <ul>
        <li><b>Supabase</b> bewaart de accounts en recepten voor ons, op servers in Frankfurt (EU).</li>
        <li>
          <b>Websites waarvan je een link geeft</b>, zoals TikTok, Instagram of YouTube. Je telefoon haalt die pagina op. Die website ziet dan
          je IP-adres, net als in een browser. Dat geldt ook voor een foto die nog op zo&apos;n website staat.
        </li>
        <li>
          <b>Google</b>, als een recept niet in het Nederlands is. Je telefoon vertaalt het dan zelf, met techniek van Google. De tekst blijft op
          je telefoon. Google krijgt wel technische gegevens: welk toestel en welke app het is, een willekeurig nummer, uit welke taal je
          vertaalt en of het goed ging. Bij het ophalen van een taalpakket ziet Google ook je IP-adres.
        </li>
        <li><b>Albert Heijn</b>, als je je lijst daarheen overzet. De producten gaan dan mee in de link die je opent.</li>
      </ul>

      <h2>Meldingen op je telefoon</h2>
      <p>Timers en seintjes maakt je telefoon zelf. Daar gaat niets voor naar ons toe.</p>

      <h2>Hoe lang we iets bewaren</h2>
      <p>
        Je account en recepten bewaren we tot jij ze verwijdert. Reservekopieën zijn daarna binnen 30 dagen weg. Logboeken bewaren we hoogstens
        90 dagen.
      </p>

      <h2 id="account-verwijderen" className="scroll-mt-24">Je account verwijderen</h2>
      <p>Dat kan op drie manieren:</p>
      <ul>
        <li><b>In de app:</b> ga naar Instellingen en dan Account. Kies daar dat je je account wilt verwijderen.</li>
        <li><b>Op de website:</b> log in en ga naar <Link href="/account">Account en privacy</Link>. Kies onderaan Account verwijderen.</li>
        <li>
          <b>Met een mail:</b> kun je niet meer inloggen, mail dan naar{" "}
          <a href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent("Bietje-account verwijderen")}`}>{SITE.contactEmail}</a> vanaf het
          adres van je account.
        </li>
      </ul>
      <p>
        We wissen dan je account, je profiel, je vrienden, je recepten, je foto&apos;s en je reviews, in de app en op de website. Dat kun je niet
        terugdraaien. Alleen reservekopieën en logboeken blijven nog even staan, zoals hierboven staat.
      </p>
      <p>Wil je ook alles op je telefoon wissen? Kies dan Opnieuw beginnen, onderaan de instellingen van de app.</p>

      <h2>Jouw rechten</h2>
      <p>
        Je gegevens downloaden of je naam aanpassen kan bij <Link href="/account">Account en privacy</Link> op deze website. Wil je iets anders
        weten, laten verbeteren of bezwaar maken, mail ons dan. We antwoorden binnen een maand.
      </p>
      <p>
        Ben je het niet eens met hoe we met je gegevens omgaan? Dan kun je een klacht indienen bij de{" "}
        <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.
      </p>

      <h2>Beveiliging</h2>
      <p>Alle verbindingen zijn versleuteld (https). Elke gebruiker kan technisch alleen bij zijn eigen recepten en bij wat vrienden delen.</p>

      <h2>Jonger dan 16?</h2>
      <p>Vraag dan eerst je ouder of verzorger of je een account mag maken.</p>
    </LegalPage>
  );
}
