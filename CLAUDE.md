# Bietje (website)

Website bij de Bietje-app (repo `kook_app`): landingspagina die de app promoot, plus recepten bekijken en bewaren. Heette eerst Kookboek. Zonder reclame. Next.js 15 (App Router), TypeScript, Tailwind v4, motion, Supabase. Live via Vercel (auto-deploy vanaf `main`).

## Werkwijze
- Eigenaar schrijft Nederlands: teksten in de site en uitleg in eenvoudig Nederlands.
- Elke wijziging op een eigen branch, met een PR naar `main`.
- Voor design: lees eerst `.claude/skills/kookboek-huisstijl`, daarna `frontend-design` en `ui-ux-pro-max`.
- Voor database en auth: `.claude/skills/supabase` en `supabase-postgres-best-practices`. Schemawijzigingen alleen via een migratie in `supabase/`, en niet zonder akkoord van de eigenaar.
- De app zelf nooit aanpassen vanuit dit werk; de site volgt de app.
- De site blijft bewust beperkt, zodat mensen de app gebruiken. Staat de app in Google Play? Vul dan `APP_LINK` in `src/lib/site.ts`; alle knoppen gaan dan vanzelf aan.
- Bezoekers zonder account krijgen bij een klik op een recept een inlog-pop-up (`src/components/InlogPoort.tsx`, regels in `src/lib/toegang.ts`). Rechtstreeks binnenkomen via Google of een gedeelde link blijft leesbaar: nooit een pop-up bij het laden.
- Wie is ingelogd krijgt op `/` een eigen startpagina (`src/components/Thuis.tsx`) in plaats van de landingspagina. `#app` bestaat op allebei.
- Voor ingelogde bezoekers duikt Bietje af en toe op met een tip over de app (`src/components/BietjeTip.tsx`, regels in `src/lib/app-tips.ts`). Nooit tijdens koken, typen of een open venster.
- De site kan bewust minder dan de gratis app: grenzen in `src/lib/site-grenzen.ts`, en winkels vergelijken zit alleen in de app. Verandert de app zijn grenzen, kijk deze dan na.
- Geen PWA/app-installatie (bewuste keuze).
- Beveiliging: links van bezoekers alleen ophalen via `src/lib/safe-fetch.ts`; nieuwe API-routes beginnen met `alleenLeden()` (`src/lib/rem-server.ts`); laadt een pagina iets van een nieuwe website, zet die dan in de CSP in `next.config.ts`. Wijzig je de database, breid dan `supabase/tests/beveiliging.sql` uit. Foto's van openbare recepten altijd via `openbareFoto()` (`src/lib/vertrouwd.ts`).
- Privacy: geen tracking, geen reclame; externe media (TikTok) pas na toestemming.

## Checks
```
npx tsc --noEmit && npx eslint src && npx vitest run
```
Pure logica hoort in `src/lib/` met tests in `src/lib/__tests__/`.
