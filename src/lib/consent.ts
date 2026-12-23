"use client";

import { useSyncExternalStore } from "react";

// Wij gebruiken alleen noodzakelijke cookies (inloggen). Video's van TikTok plaatsen wel cookies,
// daarom laden die pas na toestemming ("externe media"). Die vraag staat bij de video zelf;
// de melding onderin zie je alleen via "Cookie-instellingen".
const KEY = "kookboek-consent-v1";
export type Consent = { externalMedia: boolean; decided: boolean };
const DEFAULT: Consent = { externalMedia: false, decided: true };

const listeners = new Set<() => void>();
let cache: Consent | null = null;

function read(): Consent {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...DEFAULT, ...JSON.parse(raw), decided: true } : DEFAULT;
  } catch {
    cache = DEFAULT;
  }
  return cache!;
}

export function setConsent(next: Omit<Consent, "decided">) {
  cache = { ...next, decided: true };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* privémodus: alleen voor deze sessie */
  }
  listeners.forEach((l) => l());
}

export function reopenConsent() {
  cache = { ...read(), decided: false };
  listeners.forEach((l) => l());
}

// Vaste waarde voor de server: een nieuw object bij elke render geeft in React een oneindige lus-waarschuwing.
const SERVER_CONSENT: Consent = { externalMedia: false, decided: true };

export function useConsent(): Consent {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => SERVER_CONSENT,
  );
}
