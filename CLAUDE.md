# Kookboek

Receptensite zonder reclame. Next.js 15 (App Router), TypeScript, Tailwind v4, motion, Supabase. Live via Vercel (auto-deploy vanaf `main`).

## Werkwijze
- Eigenaar schrijft Nederlands: teksten in de site en uitleg in eenvoudig Nederlands.
- Elke wijziging op een eigen branch, met een PR naar `main`.
- Voor design: lees eerst `.claude/skills/kookboek-huisstijl`, daarna `frontend-design` en `ui-ux-pro-max`.
- Voor database en auth: `.claude/skills/supabase` en `supabase-postgres-best-practices`. Schemawijzigingen alleen via een migratie in `supabase/`, en niet zonder akkoord van de eigenaar.
- Geen PWA/app-installatie (bewuste keuze).
- Privacy: geen tracking, geen reclame; externe media (TikTok) pas na toestemming.

## Checks
```
npx tsc --noEmit && npx eslint src && npx vitest run
```
Pure logica hoort in `src/lib/` met tests in `src/lib/__tests__/`.
