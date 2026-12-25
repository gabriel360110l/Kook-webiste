import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Privacyverklaring", "/privacy");

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacyverklaring" updated={SITE.legalUpdated}>
      <p>
        Bietje gaat zorgvuldig om met je gegevens. We verzamelen zo weinig mogelijk, we verkopen niets en we tonen geen reclame.
        Hieronder lees je in gewone taal wat we bewaren, waarom, en wat jouw rechten zijn volgens de AVG.
      </p>
      <p>
        Deze tekst gaat over de website. Voor de app is er een aparte <Link href="/privacy/app">privacyverklaring van de Bietje-app</Link>.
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
          <tr><td>Je gebruikersnaam en korte tekst (alleen als je een openbaar profiel maakt)</td><td>Zodat anderen zien van wie een openbaar recept is</td><td>Uitvoering overeenkomst</td></tr>
          <tr><td>Meldingen die je doet, en meldingen over jouw openbare recepten</td><td>Misbruik tegengaan, verplicht volgens de Europese DSA</td><td>Wettelijke plicht en gerechtvaardigd belang</td></tr>
          <tr><td>Je e-mailadres en taal, als je bij &ldquo;Laat het me weten&rdquo; je adres achterlaat</td><td>Om je één mail te sturen als de app er is</td><td>Toestemming</td></tr>
          <tr><td>Technische gegevens (IP-adres, tijdstip) in serverlogs</td><td>Beveiliging en storingen oplossen</td><td>Gerechtvaardigd belang</td></tr>
        </tbody>
      </table>
      <p>
        Je recepten zijn privé. Alleen jij kunt ze zien, tenzij je zelf een deellink maakt. Wie die link heeft, kan dan dat ene recept lezen
        (met je voornaam erbij, zonder je notities). Je kunt het delen altijd weer stoppen, dan werkt de link niet meer.
      </p>

      <h2>Openbare recepten en je profiel</h2>
      <p>
        Je kunt zelf kiezen om een recept openbaar te maken. Dan kan iedereen het zien, ook zonder account, en kunnen zoekmachines zoals Google
        het vinden. Openbaar zijn alleen: je gebruikersnaam, je korte tekst, je openbare recepten en hun foto&apos;s. Nooit openbaar zijn je
        e-mailadres, je privérecepten, je notities, je boodschappenlijst, je weekmenu, je mappen en wat je hebt gemaakt.
      </p>
      <ul>
        <li>Kies liever een bijnaam dan je volledige echte naam.</li>
        <li>Foto&apos;s worden voor het uploaden verkleind. Daarbij halen we verborgen gegevens weg, zoals de plek waar de foto is gemaakt.</li>
        <li>Wil je niet gevonden worden via Google? Zet dat uit bij <Link href="/account#openbaar">Account en privacy</Link>.</li>
        <li>
          Links en TikToks die je bewaart, tellen anoniem mee in <Link href="/zoeken">Zoeken</Link>. Daar staan alleen de naam van het recept,
          de website (of het TikTok-account van de maker) en hoe vaak de link is bewaard. Niemand kan zien wie hem heeft bewaard. Je
          notities, de inhoud van het recept en je foto&apos;s komen er nooit in. Wil je dit niet? Zet het uit bij{" "}
          <Link href="/account">Account en privacy</Link>.
        </li>
        <li>
          Schrijf je een review bij een openbaar recept, dan is die openbaar met je gebruikersnaam: je sterren, je tekst, de datum en of je het
          gemaakt hebt. Je kunt je review altijd aanpassen of verwijderen. Verwijder je je account, dan verdwijnen je reviews ook.
        </li>
        <li>Iemand kan een openbaar recept of review melden. De maker ziet niet wie er gemeld heeft. Verbergen we iets, dan zie je de reden bij je recept.</li>
      </ul>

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
        Zolang je een account hebt. Verwijder je je account, dan wissen we direct je profiel, recepten (ook openbare), foto&apos;s, je meldingen
        en de meldingen over jou. Maak je een recept weer privé, dan is het meteen niet meer te zien. Zoekmachines kunnen een oude versie
        nog even laten zien, tot ze de pagina opnieuw bekijken.
        Back-ups worden binnen 30 dagen overschreven. Serverlogs bewaren we maximaal 90 dagen.
      </p>

      <h2 id="app-melding">Een mail als de app er is</h2>
      <p>
        Laat je bij &ldquo;Laat het me weten&rdquo; je e-mailadres achter, dan gebruiken we dat alleen om je één keer te mailen dat de app in
        Google Play staat. Daarna wissen we de lijst. Komt die mail er niet, dan wissen we je adres binnen ongeveer een jaar. Wil je er eerder
        af? Mail naar {SITE.contactEmail}, dan halen we je adres weg. Je adres is niet gekoppeld aan een account.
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
        technisch alleen bij zijn eigen recepten. Openbare recepten worden gelezen via een aparte weg die alleen de openbare velden doorgeeft.
      </p>

      <h2>Leeftijd</h2>
      <p>
        Ben je jonger dan 16? Vraag dan toestemming aan je ouder of verzorger voordat je een account maakt. Een openbaar profiel en openbare
        recepten kan je pas maken als je 16 jaar of ouder bent.
      </p>

      <h2>Cookies</h2>
      <p>Lees hierover meer op onze <Link href="/cookies">cookiepagina</Link>.</p>
    </LegalPage>
  );
}
