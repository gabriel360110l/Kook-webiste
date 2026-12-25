import { LegalPage } from "@/components/LegalPage";
import { titleFor } from "@/lib/i18n-server";
import { CookieSettingsButton } from "@/components/CookieNotice";
import { SITE } from "@/lib/site";

export const generateMetadata = titleFor("Cookies", "/cookies");

export default function CookiesPage() {
  return (
    <LegalPage title="Cookies" updated={SITE.legalUpdated}>
      <p>
        Bietje gebruikt geen tracking-, analyse- of advertentiecookies. We gebruiken alleen wat nodig is om de site te laten werken.
        Daarvoor is volgens de wet geen toestemming nodig.
      </p>

      <h2>Wat we opslaan</h2>
      <table>
        <thead><tr><th>Naam</th><th>Waarvoor</th><th>Hoe lang</th></tr></thead>
        <tbody>
          <tr><td>sb-…-auth-token</td><td>Houdt je ingelogd (cookie)</td><td>Tot je uitlogt</td></tr>
          <tr><td>taal, thema</td><td>Onthoudt je gekozen taal en of je de donkere modus aan of uit hebt gezet (cookie)</td><td>1 jaar</td></tr>
          <tr><td>terug-naar</td><td>Onthoudt welke pagina je bekeek toen je ging inloggen, zodat je daar weer terugkomt (cookie)</td><td>1 uur</td></tr>
          <tr><td>kookboek-consent-v1</td><td>Onthoudt je keuze over video&apos;s (in je browser)</td><td>Tot je het wist</td></tr>
          <tr><td>ing-… / step-…</td><td>Onthoudt welke ingrediënten en stappen je hebt afgevinkt (in je browser)</td><td>Tot je het tabblad sluit</td></tr>
          <tr><td>kookboek-week</td><td>Onthoudt je keuzes en menu bij Vul mijn week, zoals winkel, budget, dieet en allergie, en je winkel voor de prijzen op je boodschappenlijst (in je browser, wij krijgen dit niet)</td><td>Tot je het wist</td></tr>
          <tr><td>bietje-week-gevuld</td><td>Onthoudt welke week je deze maand liet vullen, want op de site kan dat één keer per maand (in je browser)</td><td>Tot je het wist</td></tr>
          <tr><td>bietje-tips</td><td>Onthoudt wanneer Bietje je een tip over de app gaf, zodat dat niet te vaak gebeurt (in je browser, wij krijgen dit niet)</td><td>Tot je het wist</td></tr>
          <tr><td>kookboek-timers</td><td>Houdt je lopende kooktimers bij, ook als je naar een andere pagina gaat (in je browser)</td><td>Tot de timer klaar is en je hem wegklikt</td></tr>
        </tbody>
      </table>

      <h2>TikTok-video&apos;s</h2>
      <p>
        Als je een TikTok-video afspeelt, laadt die van de servers van TikTok. TikTok plaatst dan eigen cookies en kan zien dat je
        kijkt. Daarom laden video&apos;s pas als jij dat toestaat. Je kunt je keuze altijd wijzigen.
      </p>
      <p><CookieSettingsButton /></p>
    </LegalPage>
  );
}
