# Bietje (website)

Een rustige, overzichtelijke website voor je kook- en bakrecepten. Zonder reclame.

## Wat zit erin

| Pagina | Wat het doet |
| --- | --- |
| `/` | Welkomstscherm met uitleg en een bewegend voorbeeld |
| `/over` | Over de site en veelgestelde vragen |
| `/voorbeeld` | Een voorbeeldrecept om alles uit te proberen zonder account |
| `/registreren`, `/inloggen`, `/wachtwoord-vergeten` | Account (e-mail of Google) |
| `/recepten` | Je recepten, met zoeken, filters (koken, bakken, favorieten, tijd) en de plus-knop |
| `/recepten/nieuw` | Zelf schrijven, een link plakken of een TikTok-video bewaren |
| `/recepten/[id]` | Recept met porties omrekenen, vinkjes, timers, kookmodus en printen |
| `/account` | Naam wijzigen, gegevens downloaden, cookie-keuze, account verwijderen |
| `/privacy`, `/cookies`, `/voorwaarden` | Juridische pagina's (AVG) |

## Techniek

Next.js 15 (App Router) + TypeScript, Tailwind CSS 4, Motion voor animaties, Supabase voor inloggen, database en foto's.
Kleuren, lettertypes en het figuurtje Bietje komen uit de Bietje-app. Zie `.claude/skills/kookboek-huisstijl`.

## Lokaal starten

```bash
npm install
cp .env.example .env.local   # vul je Supabase-URL en publishable key in
npm run dev
```

Tests: `npm test` · Lint: `npm run lint` · Build: `npm run build`

## Database

Het schema staat in `supabase/migrations/`. Voer het uit in de Supabase SQL-editor (of `supabase db push`).
Het maakt de tabellen `profiles`, `recipes`, `ingredients`, `steps`, de opslagmap `recipe-images`
en zet Row Level Security aan, zodat iedereen alleen zijn eigen recepten ziet.

## Online zetten (checklist)

1. **Supabase**: draai de migratie. Zet onder Authentication → URL Configuration de *Site URL* op je domein en voeg
   `https://jouwdomein.nl/auth/callback` toe aan de *Redirect URLs*.
2. **E-mail**: stel onder Authentication → SMTP een eigen e-mailprovider in (de ingebouwde van Supabase is alleen voor testen en heeft een lage limiet).
3. **Google-login** (optioneel): zet de Google-provider aan in Supabase. Zonder dit geeft de knop een nette foutmelding.
4. **Vercel**: importeer de GitHub-repo en zet `NEXT_PUBLIC_SUPABASE_URL` en `NEXT_PUBLIC_SUPABASE_ANON_KEY` als environment variables.
5. **Juridisch**: vul je naam en e-mailadres in `src/lib/site.ts` in. Die staan in de privacyverklaring en voorwaarden.
6. **Verwerkersovereenkomsten**: Supabase en Vercel bieden een DPA aan in hun dashboard; accepteer die.
