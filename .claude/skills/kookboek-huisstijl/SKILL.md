---
name: kookboek-huisstijl
description: Huisstijl en werkwijze voor de Bietje-site (heette Kookboek). Gebruik bij elke wijziging aan uiterlijk, teksten of schermen van deze site, samen met frontend-design en ui-ux-pro-max.
---

# Bietje huisstijl

De site volgt de Bietje-app (`kook_app`, `src/ui/thema.ts`). De app is de bron en wordt nooit aangepast.

## Kleuren (alleen via tokens in `src/app/globals.css`)
- Palet uit de app: wit `--background`, bijna zwart paars `--foreground`, biet `--primary`, zachtroze `--muted`, geel `--tag`/`--butter`, lijnen `--border`.
- Donkere modus volgt het apparaat (`prefers-color-scheme`). Elke kleur heeft een donkere variant in hetzelfde bestand.
- Nooit `text-white`, `bg-black` of hex-kleuren in componenten. Gebruik de paren `bg-primary`/`text-on-primary`, `bg-accent`/`text-on-accent`, `bg-destructive`/`text-on-destructive`, `bg-panel`/`text-on-panel` (grote bietkleurige vlakken), `bg-ink-deep`/`text-on-ink` (altijd donker), `bg-butter`/`text-on-butter` (vast geel, kookmodus).
- Overlays: `bg-ink-deep/40`, niet `bg-foreground/40`.

## Letters
- Koppen: Bagel Fat One (klasse `font-serif`). Heeft maar één dikte, dus nooit nep-vet.
- In die letter lijkt 00 klein op 88: zet een prijs van nul als `rond` in `Prijskaartje`.
- Tekst: Atkinson Hyperlegible Next, 17px, goed leesbaar op armlengte in de keuken.

## Opmaak
- Liever kolommen met een lijn erboven (`border-t-2 border-foreground pt-5`) dan rijen identieke kaartjes.
- Links uitgelijnd, korte regels (max ~70 tekens).
- Hoeken naar rangorde (`rounded-xl` knoppen, `rounded-3xl` grote vlakken).

## Bietje
- `src/components/bietje/Bietje.tsx` tekent het figuurtje, `Duo.tsx` zet er een tekstballon bij. Eén Bietje per scherm is genoeg.
- App-knoppen gaan via `AppKnop.tsx`, schermen van de app via `Telefoon.tsx`.

## Beweging
- Eén georkestreerd moment: Bietje die zwaait en praat op de startpagina.
- Verder alleen beweging als antwoord op een actie (afvinken, toevoegen, openen).
- Geen fade-up per sectie, geen hover-lift op elke kaart.

## Niet doen
- Hoofdletter-labels boven koppen, meta-tekst met middenpunten ("A · B"), één gekleurd woord in een kop, gestippelde lege vakken met drie kaartjes.

## Teksten
- Eenvoudig Nederlands, actief: "Zet op boodschappenlijst", niet "Verzenden".
- Lege schermen vertellen wat je nu kunt doen, met de belangrijkste actie direct op het scherm.

## Controleren voor elke merge
1. `npx tsc --noEmit`, `npx eslint src`, `npx vitest run`.
2. Screenshots op computer en telefoon, licht en donker.
3. Toegankelijkheid: axe (WCAG 2 A/AA) moet 0 problemen geven.
