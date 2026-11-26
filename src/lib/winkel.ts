/**
 * De winkel onder Aankoop → Keukenspullen: spullen per kopje, los van je recepten.
 * Winkellinks komen later: zet dan een https-link bij `link`. De site laat er vanzelf
 * "Advertentie" bij zien (verplicht bij links waar je geld voor krijgt).
 */

export interface ShopItem {
  id: string;
  name: string;
  /** Waarom dit handig is, in één zin. */
  tip: string;
  /** Link naar een winkel (affiliate). Leeg = nog geen link. */
  link?: string;
  /** Naam van de winkel, bijv. "Bol". */
  shop?: string;
}

export interface ShopCategory {
  id: string;
  name: string;
  items: ShopItem[];
}

export const SHOP: ShopCategory[] = [
  {
    id: "pannen",
    name: "Pannen",
    items: [
      { id: "koekenpan", name: "Koekenpan met antiaanbaklaag (28 cm)", tip: "Voor bijna alles: eieren, groente, vlees. Let op dat hij ook op inductie werkt." },
      { id: "kookpan", name: "Kookpan met deksel (3 liter)", tip: "Voor pasta, rijst, soep en saus." },
      { id: "braadpan", name: "Braadpan of stoofpan", tip: "Voor stoofvlees, soep en grote porties. Mag vaak ook de oven in." },
      { id: "wok", name: "Wok", tip: "Voor roerbakken op hoog vuur, zoals nasi, bami en noedels." },
      { id: "ovenschaal", name: "Ovenschaal", tip: "Voor lasagne, ovenschotels en groente uit de oven." },
    ],
  },
  {
    id: "snijden",
    name: "Messen en snijden",
    items: [
      { id: "koksmes", name: "Koksmes", tip: "Eén goed, scherp mes snijdt veiliger en sneller dan vijf botte." },
      { id: "snijplank", name: "Grote snijplank", tip: "Liefst een die niet schuift. Hout of kunststof werkt allebei." },
      { id: "dunschiller", name: "Dunschiller", tip: "Voor aardappels, wortels en asperges." },
      { id: "rasp", name: "Rasp", tip: "Voor kaas, citroenschil, knoflook en gember." },
      { id: "messenslijper", name: "Messenslijper", tip: "Houdt je messen scherp, zo gaat snijden veel makkelijker." },
    ],
  },
  {
    id: "gerei",
    name: "Lepels en keukengerei",
    items: [
      { id: "houten-lepels", name: "Houten lepels", tip: "Krassen je pan niet en worden niet heet." },
      { id: "spatel", name: "Spatel (siliconen)", tip: "Om te bakken en om kommen helemaal leeg te schrapen." },
      { id: "pollepel", name: "Pollepel en schuimspaan", tip: "Voor soep opscheppen en dingen uit kokend water halen." },
      { id: "garde", name: "Garde", tip: "Voor sauzen, beslag en eieren." },
      { id: "tang", name: "Keukentang", tip: "Om vlees en groente om te draaien zonder te prikken." },
      { id: "vergiet", name: "Vergiet", tip: "Om pasta en groente af te gieten." },
    ],
  },
  {
    id: "bakken",
    name: "Bakken",
    items: [
      { id: "weegschaal", name: "Keukenweegschaal", tip: "Bij bakken moet het precies; een digitale weegschaal helpt echt." },
      { id: "mengkommen", name: "Mengkommen", tip: "Een set van een paar maten is het handigst." },
      { id: "springvorm", name: "Springvorm (24 cm)", tip: "Voor taart en cheesecake." },
      { id: "cakevorm", name: "Cakevorm", tip: "Voor cake en bananenbrood." },
      { id: "bakmat", name: "Bakmat of bakpapier", tip: "Niks blijft plakken op je bakplaat." },
      { id: "deegroller", name: "Deegroller", tip: "Voor koekjes, pizza en taartdeeg." },
    ],
  },
  {
    id: "apparaten",
    name: "Apparaten",
    items: [
      { id: "staafmixer", name: "Staafmixer", tip: "Soep glad maken in de pan zelf. Klein en niet duur." },
      { id: "handmixer", name: "Handmixer", tip: "Voor slagroom, beslag en eiwit." },
      { id: "blender", name: "Blender", tip: "Voor smoothies, sauzen en pesto." },
      { id: "airfryer", name: "Airfryer", tip: "Krokant zonder veel olie, en sneller dan de oven." },
      { id: "rijstkoker", name: "Rijstkoker", tip: "Altijd goede rijst, zonder op te letten." },
    ],
  },
  {
    id: "opbergen",
    name: "Opbergen en restjes",
    items: [
      { id: "vershouddozen", name: "Vershouddozen", tip: "Voor restjes in de koelkast en om eten mee te nemen." },
      { id: "diepvrieszakjes", name: "Diepvrieszakjes", tip: "Om restjes en porties in te vriezen." },
      { id: "voorraadpotten", name: "Voorraadpotten", tip: "Houden pasta, rijst en meel droog en goed." },
      { id: "ijsblokjesbak", name: "IJsblokjesbakje", tip: "Om tomatenpuree, kruiden of bouillon per beetje in te vriezen." },
    ],
  },
];

/** Alleen echte https-links tellen; zo kan een tikfout geen rare link op de site zetten. */
export function shopLink(item: ShopItem): string | null {
  if (!item.link) return null;
  try {
    const url = new URL(item.link);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
