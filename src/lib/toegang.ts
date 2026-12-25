const INLOGGEN_NODIG = ["/recepten", "/weekmenu", "/boodschappen", "/account", "/beheer", "/api/import", "/api/tiktok", "/api/video", "/api/translate", "/api/export"];
/** Zit onder een pad met inloggen, maar is voor iedereen: hier staat niets persoonlijks. */
const OPEN = ["/recepten/ontdek", "/weekmenu/vullen"];

const onder = (pad: string, basis: string) => pad === basis || pad.startsWith(`${basis}/`);

export function moetInloggen(pad: string): boolean {
  if (OPEN.some((b) => onder(pad, b))) return false;
  return INLOGGEN_NODIG.some((b) => pad.startsWith(b));
}

/** Mag je openen via Google of een gedeelde link, maar klik je er op de site op, dan vragen we eerst om een account. */
const EERST_ACCOUNT = ["/recepten/ontdek/", "/gerecht/", "/recept/", "/kok/", "/weekmenu/vullen"];

export function vraagtAccount(pad: string): boolean {
  return moetInloggen(pad) || EERST_ACCOUNT.some((b) => pad.startsWith(b));
}

/** Staat er een Supabase-sessie in de cookies? Alleen om de pop-up te kiezen; de server controleert het echt. */
export const heeftSessie = (cookies: string) => /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=[^;]/.test(cookies);

/** Waar iemand na het inloggen heen gaat. Alleen paden op onze eigen site, nooit een andere website. */
export function veiligPad(pad: string | null | undefined, anders = "/recepten"): string {
  return pad && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(pad) ? pad : anders;
}

/** Onthoudt kort waar iemand was, want na Google of de bevestigingsmail kom je via een andere pagina terug. */
export const TERUG_COOKIE = "terug-naar";
