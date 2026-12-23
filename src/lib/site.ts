// Vul deze gegevens in voordat de site online gaat (verplicht volgens de AVG).
export const SITE = {
  name: "Kookboek",
  owner: "Gabriel",
  contactEmail: "info.gab36@gmail.com",
  legalUpdated: "25 november 2026",
};

/** Het vaste adres van de site, voor Google en voor gedeelde links. Komt er een eigen domein, zet dat dan in NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://kook-webiste-49kq.vercel.app" : "http://localhost:3000");
