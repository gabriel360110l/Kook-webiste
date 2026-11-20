import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Privacyverklaring");

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacyverklaring" updated={SITE.legalUpdated}>
      <p>
        Kookboek gaat zorgvuldig om met je gegevens. We verzamelen zo weinig mogelijk, we verkopen niets en we tonen geen reclame.
        Hieronder lees je in gewone taal wat we bewaren, waarom, en wat jouw rechten zijn volgens de AVG.
      </p>

      <h2>Wie is verantwoordelijk?</h2>
      <p>
        {SITE.owner} is verantwoordelijk voor de verwerking van je gegevens. Vragen? Mail naar {SITE.contactEmail}.
      </p>

      <h2>Welke gegevens bewaren we?</h2>
      <table>
        <thead><tr><th>Gegevens</th><th>Waarom</th><th>Grondslag</th></tr></thead>
        <tbody>
          <tr><td>E-mailadres en (versleuteld) wachtwoord</td><td>Zodat je kunt inloggen</td><td>Uitvoering overeenkomst</td></tr>
          <tr><td>Je naam (optioneel)</td><td>Om je te begroeten</td><td>Uitvoering overeenkomst</td></tr>
          <tr><td>Je recepten, foto&apos;s, notities en links</td><td>Dat is de dienst zelf</td><td>Uitvoering overeenkomst</td></tr>
          <tr><td>Je boodschappenlijst en weekmenu</td><td>Dat is de dienst zelf</td><td>Uitvoering overeenkomst</td></tr>
          <tr><td>Technische gegevens (IP-adres, tijdstip) in serverlogs</td><td>Beveiliging en storingen oplossen</td><td>Gerechtvaardigd belang</td></tr>
        </tbody>
      </table>
      <p>
        Je recepten zijn privé. Alleen jij kunt ze zien, tenzij je zelf een deellink maakt. Wie die link heeft, kan dan dat ene recept lezen
        (met je voornaam erbij, zonder je notities). Je kunt het delen altijd weer stoppen, dan werkt de link niet meer.
      </p>

      <h2>Met wie delen we gegevens?</h2>
      <p>We delen niets met adverteerders. We gebruiken deze diensten om de website te laten werken (verwerkers):</p>
      <ul>
        <li><b>Supabase</b>: database, inloggen en opslag van foto&apos;s. Je gegevens staan op servers in Frankfurt (EU).</li>
        <li><b>Vercel</b>: hosting van de website.</li>
        <li><b>Google</b>: alleen als je kiest voor &ldquo;Doorgaan met Google&rdquo;.</li>
        <li><b>TikTok</b>: alleen als je een TikTok-video afspeelt en daar toestemming voor hebt gegeven. TikTok verwerkt dan zelf gegevens volgens zijn eigen privacybeleid.</li>
      </ul>
      <p>
        Als je een link importeert, haalt onze server die pagina op. De website waar het recept vandaan komt ziet dan ons serveradres, niet het jouwe.
      </p>

      <h2>Hoe lang bewaren we je gegevens?</h2>
      <p>
        Zolang je een account hebt. Verwijder je je account, dan wissen we direct je profiel, recepten en foto&apos;s.
        Back-ups worden binnen 30 dagen overschreven. Serverlogs bewaren we maximaal 90 dagen.
      </p>

      <h2>Jouw rechten</h2>
      <ul>
        <li><b>Inzage en overdraagbaarheid</b>: download al je gegevens als bestand via <Link href="/account">Account en privacy</Link>.</li>
        <li><b>Correctie</b>: je kunt je recepten en naam altijd zelf aanpassen.</li>
        <li><b>Verwijdering</b>: verwijder je account zelf via <Link href="/account">Account en privacy</Link>.</li>
        <li><b>Bezwaar en beperking</b>: mail ons en we reageren binnen een maand.</li>
      </ul>
      <p>
        Ben je het niet eens met hoe we met je gegevens omgaan? Dan kun je een klacht indienen bij de{" "}
        <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.
      </p>

      <h2>Beveiliging</h2>
      <p>
        Alle verbindingen zijn versleuteld (https). Wachtwoorden worden nooit leesbaar opgeslagen. Elke gebruiker kan
        technisch alleen bij zijn eigen recepten.
      </p>

      <h2>Leeftijd</h2>
      <p>Ben je jonger dan 16? Vraag dan toestemming aan je ouder of verzorger voordat je een account maakt.</p>

      <h2>Cookies</h2>
      <p>Lees hierover meer op onze <Link href="/cookies">cookiepagina</Link>.</p>
    </LegalPage>
  );
}
