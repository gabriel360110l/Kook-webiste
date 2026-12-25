// Vul deze gegevens in voordat de site online gaat (verplicht volgens de AVG).
export const SITE = {
  name: "Bietje",
  owner: "Gabriel",
  contactEmail: "info.gab36@gmail.com",
  legalUpdated: "25 december 2026",
  /** Datum van de privacytekst van de app (/privacy/app). */
  appPrivacyVan: "25 december 2026",
};

/** Het vaste adres van de site, voor Google en voor gedeelde links. Komt er een eigen domein, zet dat dan in NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://kook-webiste-49kq.vercel.app" : "http://localhost:3000");

/**
 * De link naar de app in Google Play. Leeg = de app staat er nog niet in; dan zegt elke app-knop "Binnenkort in Google Play".
 * Zet de link hier neer en alle knoppen op de site gaan aan.
 */
export const APP_LINK = "";
