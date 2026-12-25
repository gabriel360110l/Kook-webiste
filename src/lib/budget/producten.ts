import type { Allergeen, Soort, WinkelId } from "./types";

/**
 * Wat je in de winkel koopt voor een ingrediënt, met de prijs bij vier supermarkten.
 *
 * Prijzen: open prijslijst van Checkjebon (https://github.com/supermarkt/checkjebon), opgehaald op PRIJS_DATUM.
 * Elk product is met de hand gekozen, want zoeken op naam geeft fouten ("citroen" werd een fles frisdrank).
 * Voedingswaarde: USDA National Nutrient Database SR28 (publiek domein), per 100 gram eetbaar rauw product,
 * al vermenigvuldigd met het deel dat je echt eet (zonder schil, bot of vocht uit het blik).
 * Voor bami- en soepgroente staat het gemiddelde van kool, wortel, prei en taugé.
 */
export const PRIJS_DATUM = "2026-12-22";

/** [prijs in euro, inhoud in gram of ml, 1 = geschat omdat de winkel hem niet in de lijst heeft] */
export type Prijs = [number, number, 1?];

export interface Product {
  id: string;
  naam: string;
  /** Welke ingrediëntnamen hierbij horen. De eerste in de lijst die past wint. */
  match: RegExp;
  /** Gram (of ml) per eenheid. "" = per stuk, zoals "2 uien". */
  maten: Record<string, number>;
  /** Kcal, eiwit, koolhydraten en vet per 100 g. */
  voeding: [number, number, number, number];
  allergenen: Allergeen[];
  soort: Soort[];
  /** Hoe je het telt in de winkel; leeg = in gram. */
  toon: "" | "st" | "bos" | "blik";
  /** Productnummer bij Albert Heijn, voor de knop naar je AH-lijst. */
  ah: number | null;
  prijs: Record<WinkelId, Prijs>;
}

export interface Kast {
  naam: string;
  match: RegExp;
  voeding: [number, number, number, number];
  allergenen: Allergeen[];
}

// prettier-ignore
export const PRODUCTEN: Product[] = [
  { id: "andijvie", naam: "Gesneden andijvie", match: /andijvie/, maten: {}, voeding: [17, 1.3, 3.4, 0.2], allergenen: [], soort: [], toon: "", ah: 4074, prijs: { ah: [1.79, 400], jumbo: [1.89, 400], lidl: [1.65, 400], dirk: [1.69, 400] } },
  { id: "zuurkool", naam: "Zuurkool", match: /zuurkool/, maten: {}, voeding: [19, 0.9, 4.3, 0.1], allergenen: [], soort: [], toon: "", ah: null, prijs: { ah: [0.98, 500, 1], jumbo: [1.79, 500], lidl: [0.51, 520], dirk: [0.65, 500] } },
  { id: "spruit", naam: "Spruitjes", match: /spruit(jes|en)/, maten: {}, voeding: [39, 3, 8.1, 0.3], allergenen: [], soort: [], toon: "", ah: 4095, prijs: { ah: [1.39, 500], jumbo: [1.25, 450], lidl: [0.99, 500], dirk: [1.29, 750] } },
  { id: "witlof", naam: "Witlof", match: /witlof/, maten: { "": 125 }, voeding: [15, 0.8, 3.6, 0.1], allergenen: [], soort: [], toon: "", ah: 217120, prijs: { ah: [1.3, 500], jumbo: [1.49, 500], lidl: [1.15, 500], dirk: [2.38, 1000] } },
  { id: "bamigroente", naam: "Nasi- of bamigroente", match: /(nasi|bami)-? ?(of bami)?groente/, maten: {}, voeding: [30, 1.4, 6.8, 0.2], allergenen: [], soort: [], toon: "", ah: 582311, prijs: { ah: [1.49, 450], jumbo: [1.54, 450, 1], lidl: [1.65, 450], dirk: [1.49, 450] } },
  { id: "soepgroente", naam: "Soepgroente", match: /soepgroente/, maten: {}, voeding: [30, 1.4, 6.8, 0.2], allergenen: [], soort: [], toon: "", ah: 469776, prijs: { ah: [1.25, 400], jumbo: [0.99, 450], lidl: [1.12, 250], dirk: [1.15, 400] } },
  { id: "ham", naam: "Achterham", match: /^(achter)?ham$/, maten: { "plak": 20, "plakken": 20 }, voeding: [100, 16.9, 0.6, 3.4], allergenen: [], soort: ["varken"], toon: "", ah: 543345, prijs: { ah: [1.99, 150], jumbo: [1.89, 175], lidl: [1.79, 150], dirk: [1.79, 150] } },
  { id: "vissticks", naam: "Vissticks", match: /vissticks/, maten: { "": 30 }, voeding: [277, 11, 21.7, 16.2], allergenen: ["vis", "gluten"], soort: ["vis"], toon: "", ah: 467462, prijs: { ah: [1.45, 450], jumbo: [1.75, 450], lidl: [1.65, 450], dirk: [3.34, 420] } },
  { id: "tonijn", naam: "Tonijn in blik", match: /tonijn(?!steak|filet)/, maten: { "blik": 145, "blikje": 145, "blikjes": 145, "blikken": 145 }, voeding: [60, 13.6, 0, 0.7], allergenen: ["vis"], soort: ["vis"], toon: "blik", ah: 496941, prijs: { ah: [1.94, 145], jumbo: [2.09, 160], lidl: [1.79, 150], dirk: [1.34, 160] } },
  { id: "roomkaas", naam: "Roomkaas met kruiden", match: /roomkaas/, maten: {}, voeding: [295, 7.1, 3.5, 28.6], allergenen: ["melk"], soort: [], toon: "", ah: 239019, prijs: { ah: [1.19, 150], jumbo: [1.07, 125], lidl: [0.99, 200], dirk: [1.18, 150] } },
  { id: "wittebonen", naam: "Witte bonen", match: /witte bonen/, maten: { "blik": 400, "blikken": 400 }, voeding: [114, 7.3, 21.2, 0.3], allergenen: [], soort: [], toon: "blik", ah: 585656, prijs: { ah: [0.89, 400], jumbo: [1.19, 340], lidl: [1.49, 540], dirk: [1.19, 340] } },
  { id: "bruinebonen", naam: "Bruine bonen", match: /bruine bonen/, maten: { "blik": 400, "blikken": 400 }, voeding: [82, 4.6, 15.2, 0.6], allergenen: [], soort: [], toon: "blik", ah: 195566, prijs: { ah: [0.99, 400], jumbo: [0.86, 340], lidl: [0.91, 465], dirk: [0.69, 340] } },
  { id: "penne", naam: "Penne", match: /penne/, maten: {}, voeding: [371, 13, 74.7, 1.5], allergenen: ["gluten"], soort: [], toon: "", ah: 62027, prijs: { ah: [0.85, 500], jumbo: [1.29, 500], lidl: [0.59, 500], dirk: [0.83, 500] } },
  { id: "pesto", naam: "Groene pesto", match: /pesto/, maten: { "pot": 190, "potje": 190 }, voeding: [426, 5, 6.1, 42.4], allergenen: ["melk", "noten"], soort: [], toon: "", ah: 170655, prijs: { ah: [1.15, 190], jumbo: [1.13, 190], lidl: [1.12, 190], dirk: [1.13, 190] } },
  { id: "appelmoes", naam: "Appelmoes", match: /appelmoes/, maten: { "pot": 710 }, voeding: [68, 0.2, 17.5, 0.2], allergenen: [], soort: [], toon: "", ah: 492393, prijs: { ah: [0.65, 710], jumbo: [0.35, 710], lidl: [0.23, 720], dirk: [0.55, 360] } },
  { id: "appel", naam: "Appels", match: /^appels?$/, maten: { "": 170 }, voeding: [48, 0.3, 12.7, 0.1], allergenen: [], soort: [], toon: "", ah: null, prijs: { ah: [1.79, 1000, 1], jumbo: [1.99, 1500], lidl: [1.79, 1000, 1], dirk: [1.79, 1000] } },
  { id: "zoeteaardappel", naam: "Zoete aardappel", match: /zoete aardappel/, maten: { "": 300 }, voeding: [77, 1.4, 18.1, 0.1], allergenen: [], soort: [], toon: "st", ah: 164358, prijs: { ah: [3.29, 1000], jumbo: [2.83, 1000, 1], lidl: [2.83, 1000, 1], dirk: [2.38, 1000] } },
  { id: "krieltjes", naam: "Krieltjes", match: /krielt/, maten: { "": 25 }, voeding: [77, 2, 17.5, 0.1], allergenen: [], soort: [], toon: "", ah: 198690, prijs: { ah: [1.25, 600], jumbo: [1.25, 600], lidl: [1.29, 700], dirk: [1.29, 700] } },
  { id: "friet", naam: "Ovenfriet", match: /friet/, maten: {}, voeding: [147, 2.2, 24.8, 4.7], allergenen: [], soort: [], toon: "", ah: 195093, prijs: { ah: [1.59, 750], jumbo: [1.49, 1000], lidl: [1.47, 1000], dirk: [1.99, 750] } },
  { id: "aardappel", naam: "Aardappelen", match: /aardappel/, maten: { "": 150 }, voeding: [69, 1.8, 15.8, 0.1], allergenen: [], soort: [], toon: "", ah: 111388, prijs: { ah: [1.55, 1000], jumbo: [1.39, 1000], lidl: [1.09, 1000], dirk: [1.49, 1000] } },
  { id: "bosui", naam: "Bosui", match: /lente-?ui/, maten: { "bosje": 100, "": 15 }, voeding: [29, 1.6, 6.6, 0.2], allergenen: [], soort: [], toon: "bos", ah: 169813, prijs: { ah: [0.85, 100], jumbo: [0.99, 100], lidl: [0.89, 100, 1], dirk: [0.79, 100] } },
  { id: "rodeui", naam: "Rode uien", match: /rode ui/, maten: { "": 100 }, voeding: [36, 1, 8.4, 0.1], allergenen: [], soort: [], toon: "", ah: 439146, prijs: { ah: [1.25, 1000], jumbo: [1.09, 500], lidl: [0.89, 750], dirk: [0.99, 1000] } },
  { id: "ui", naam: "Uien", match: /^ui(en)?$|zilveruitjes/, maten: { "": 100 }, voeding: [36, 1, 8.4, 0.1], allergenen: [], soort: [], toon: "", ah: 4083, prijs: { ah: [0.99, 1000], jumbo: [0.89, 1000], lidl: [0.89, 1000], dirk: [0.59, 1000] } },
  { id: "knoflook", naam: "Knoflook", match: /^knoflook$/, maten: { "teentje": 5, "teentjes": 5, "teen": 5, "bol": 50, "": 50 }, voeding: [134, 5.8, 29.8, 0.5], allergenen: [], soort: [], toon: "", ah: 4160, prijs: { ah: [1.29, 100], jumbo: [1.29, 50], lidl: [0.59, 50], dirk: [1.49, 150] } },
  { id: "wortel", naam: "Wortels", match: /wortel/, maten: { "": 100 }, voeding: [37, 0.8, 8.6, 0.2], allergenen: [], soort: [], toon: "", ah: 39144, prijs: { ah: [1.15, 680], jumbo: [1.15, 680], lidl: [0.99, 720], dirk: [0.99, 680] } },
  { id: "rodepeper", naam: "Verse peper", match: /(rode|groene|gele|scotch bonnet) peper/, maten: { "": 15 }, voeding: [28, 0.9, 5.4, 0.3], allergenen: [], soort: [], toon: "", ah: 415238, prijs: { ah: [0.55, 15], jumbo: [0.85, 30, 1], lidl: [0.99, 45, 1], dirk: [0.79, 30] } },
  { id: "paprika", naam: "Paprika", match: /(rode|gele|groene) (punt)?paprika|^paprika('s)?$/, maten: { "": 180 }, voeding: [26, 0.8, 5.1, 0.3], allergenen: [], soort: [], toon: "st", ah: 4117, prijs: { ah: [0.79, 180], jumbo: [1.29, 180], lidl: [0.99, 180], dirk: [0.59, 180] } },
  { id: "champignon", naam: "Champignons", match: /champignon|paddenstoel/, maten: { "": 18 }, voeding: [22, 3.1, 3.3, 0.3], allergenen: [], soort: [], toon: "", ah: 4169, prijs: { ah: [1.09, 250], jumbo: [1.09, 250], lidl: [1.05, 250], dirk: [1.45, 250] } },
  { id: "tomatenpuree", naam: "Tomatenpuree", match: /tomatenpuree/, maten: { "blik": 70, "blikje": 70 }, voeding: [82, 4.3, 18.9, 0.5], allergenen: [], soort: [], toon: "", ah: 3527, prijs: { ah: [0.65, 140], jumbo: [0.69, 140], lidl: [0.99, 208], dirk: [0.65, 70] } },
  { id: "tomatenblokjes", naam: "Tomatenblokjes", match: /tomatenblokjes/, maten: { "blik": 400, "blikken": 400 }, voeding: [16, 0.8, 3.5, 0.2], allergenen: [], soort: [], toon: "blik", ah: 30851, prijs: { ah: [0.59, 400], jumbo: [0.33, 400], lidl: [0.33, 425], dirk: [0.64, 400] } },
  { id: "passata", naam: "Gezeefde tomaten", match: /gezeefde tomaten|passata/, maten: { "pak": 500 }, voeding: [38, 1.6, 9, 0.2], allergenen: [], soort: [], toon: "", ah: 481844, prijs: { ah: [0.79, 500], jumbo: [0.58, 500], lidl: [0.54, 500], dirk: [0.78, 500] } },
  { id: "tomaat", naam: "Tomaten", match: /tomaat|tomaten/, maten: { "": 100 }, voeding: [18, 0.9, 3.9, 0.2], allergenen: [], soort: [], toon: "", ah: 4088, prijs: { ah: [1.55, 500], jumbo: [1.99, 500], lidl: [1.69, 1000], dirk: [1.9, 1000] } },
  { id: "komkommer", naam: "Komkommer", match: /komkommer/, maten: { "": 350 }, voeding: [15, 0.7, 3.6, 0.1], allergenen: [], soort: [], toon: "st", ah: 54074, prijs: { ah: [0.85, 350], jumbo: [0.79, 350], lidl: [0.75, 350], dirk: [0.79, 350] } },
  { id: "courgette", naam: "Courgette", match: /courgette/, maten: { "": 300 }, voeding: [16, 1.1, 2.9, 0.3], allergenen: [], soort: [], toon: "st", ah: 4164, prijs: { ah: [0.65, 300], jumbo: [0.75, 300], lidl: [0.72, 300], dirk: [0.55, 300] } },
  { id: "aubergine", naam: "Aubergine", match: /aubergine/, maten: { "": 300 }, voeding: [24, 0.9, 5.6, 0.2], allergenen: [], soort: [], toon: "st", ah: 4180, prijs: { ah: [0.59, 300], jumbo: [0.99, 300], lidl: [0.89, 300], dirk: [0.75, 300] } },
  { id: "spinazie", naam: "Spinazie", match: /spinazie/, maten: {}, voeding: [23, 2.9, 3.6, 0.4], allergenen: [], soort: [], toon: "", ah: 67746, prijs: { ah: [1.15, 450], jumbo: [1.25, 450], lidl: [1.79, 450], dirk: [1.49, 450] } },
  { id: "sperzieboon", naam: "Sperziebonen", match: /sperziebonen/, maten: {}, voeding: [29, 1.7, 6.6, 0.2], allergenen: [], soort: [], toon: "", ah: 231530, prijs: { ah: [2.05, 500], jumbo: [1.88, 500, 1], lidl: [1.89, 500], dirk: [1.69, 500] } },
  { id: "broccoli", naam: "Broccoli", match: /broccoli/, maten: { "": 500 }, voeding: [24, 2, 4.6, 0.3], allergenen: [], soort: [], toon: "st", ah: 4177, prijs: { ah: [1.05, 500], jumbo: [1.35, 500], lidl: [2.05, 400], dirk: [1.99, 800] } },
  { id: "bloemkool", naam: "Bloemkool", match: /bloemkool/, maten: { "": 700 }, voeding: [15, 1.1, 3, 0.2], allergenen: [], soort: [], toon: "st", ah: 4183, prijs: { ah: [1.69, 700], jumbo: [1.79, 700], lidl: [1.79, 700], dirk: [1.65, 700] } },
  { id: "boerenkool", naam: "Boerenkool", match: /boerenkool/, maten: {}, voeding: [49, 4.3, 8.8, 0.9], allergenen: [], soort: [], toon: "", ah: 51768, prijs: { ah: [1.99, 300], jumbo: [1.09, 450], lidl: [1.99, 500], dirk: [0.89, 300] } },
  { id: "kool", naam: "Witte kool of spitskool", match: /(witte|chinese|spits) ?kool/, maten: { "": 800 }, voeding: [21, 1.1, 4.9, 0.1], allergenen: [], soort: [], toon: "st", ah: 239451, prijs: { ah: [1.65, 800], jumbo: [1.99, 800], lidl: [1.49, 800], dirk: [1.49, 800] } },
  { id: "prei", naam: "Prei", match: /prei/, maten: { "": 200 }, voeding: [43, 1, 9.9, 0.2], allergenen: [], soort: [], toon: "st", ah: 171425, prijs: { ah: [0.55, 200], jumbo: [0.59, 200], lidl: [0.55, 200], dirk: [0.49, 200] } },
  { id: "knolselderij", naam: "Knolselderij", match: /knolselderij/, maten: { "": 700 }, voeding: [32, 1.1, 6.9, 0.2], allergenen: [], soort: [], toon: "st", ah: 108358, prijs: { ah: [1.49, 700], jumbo: [1.32, 700, 1], lidl: [1.29, 700], dirk: [1.19, 700] } },
  { id: "selderij", naam: "Verse selderij", match: /^selderij$/, maten: { "bosje": 30 }, voeding: [14, 0.6, 2.7, 0.2], allergenen: [], soort: [], toon: "bos", ah: 238973, prijs: { ah: [1.19, 40], jumbo: [1.35, 45], lidl: [0.99, 20], dirk: [0.99, 40] } },
  { id: "bleekselderij", naam: "Bleekselderij", match: /bleekselderij/, maten: { "stengel": 40, "stengels": 40, "": 500 }, voeding: [14, 0.6, 2.7, 0.2], allergenen: [], soort: [], toon: "", ah: 4178, prijs: { ah: [1.25, 500], jumbo: [1.39, 500], lidl: [1.29, 500], dirk: [1.15, 500] } },
  { id: "tauge", naam: "Taugé", match: /taug/, maten: {}, voeding: [30, 3, 5.9, 0.2], allergenen: [], soort: [], toon: "", ah: 41156, prijs: { ah: [1.99, 250], jumbo: [1.99, 250], lidl: [0.99, 250], dirk: [1.95, 250] } },
  { id: "sla", naam: "IJsbergsla", match: /sla$/, maten: { "krop": 400, "blaadjes": 15, "blaadje": 15, "": 400 }, voeding: [13, 0.8, 2.7, 0.1], allergenen: [], soort: [], toon: "st", ah: 4099, prijs: { ah: [1.05, 400], jumbo: [1.09, 400], lidl: [0.79, 400], dirk: [0.99, 400] } },
  { id: "avocado", naam: "Avocado", match: /avocado/, maten: { "": 200 }, voeding: [112, 1.4, 5.9, 10.3], allergenen: [], soort: [], toon: "st", ah: 169797, prijs: { ah: [1.35, 200], jumbo: [1.39, 200], lidl: [1.29, 200], dirk: [1.19, 200] } },
  { id: "radijs", naam: "Radijs", match: /radijs/, maten: { "bosje": 150, "": 10 }, voeding: [14, 0.6, 3.1, 0.1], allergenen: [], soort: [], toon: "bos", ah: 441049, prijs: { ah: [0.79, 200], jumbo: [0.85, 200], lidl: [0.89, 250], dirk: [0.89, 150] } },
  { id: "rookworst", naam: "Gelderse rookworst", match: /rookworst/, maten: { "": 275 }, voeding: [320, 12, 2.4, 28.7], allergenen: ["gluten", "melk", "soja"], soort: ["varken"], toon: "st", ah: 229797, prijs: { ah: [1.35, 275], jumbo: [3.29, 275], lidl: [1.09, 275], dirk: [1.09, 225] } },
  { id: "spekjes", naam: "Spekreepjes", match: /spekjes|spekblok/, maten: {}, voeding: [417, 12.6, 1.3, 39.7], allergenen: [], soort: ["varken"], toon: "", ah: 221032, prijs: { ah: [3.29, 300], jumbo: [3.29, 300], lidl: [3.19, 380], dirk: [2.89, 250] } },
  { id: "chorizo", naam: "Chorizo", match: /chorizo/, maten: {}, voeding: [455, 24.1, 1.9, 38.3], allergenen: ["melk"], soort: ["varken"], toon: "", ah: 129552, prijs: { ah: [2.99, 250], jumbo: [2.99, 250], lidl: [2.79, 250], dirk: [2.69, 250] } },
  { id: "pancetta", naam: "Pancetta", match: /pancetta/, maten: {}, voeding: [417, 12.6, 1.3, 39.7], allergenen: [], soort: ["varken"], toon: "", ah: 563343, prijs: { ah: [2.49, 100], jumbo: [2.89, 80], lidl: [3.05, 100, 1], dirk: [3.05, 100, 1] } },
  { id: "varkensgehakt", naam: "Half-om-half gehakt", match: /half-om-half|varkensgehakt/, maten: {}, voeding: [254, 17.2, 0, 20], allergenen: [], soort: ["rund", "varken"], toon: "", ah: 4007, prijs: { ah: [5.29, 500], jumbo: [4.59, 500], lidl: [4.59, 500], dirk: [4.75, 500] } },
  { id: "gehakt", naam: "Rundergehakt", match: /rundergehakt/, maten: {}, voeding: [215, 18.6, 0, 15], allergenen: [], soort: ["rund"], toon: "", ah: 594927, prijs: { ah: [5.85, 500], jumbo: [4.15, 300], lidl: [5.21, 500, 1], dirk: [5.89, 500] } },
  { id: "kipfilet", naam: "Kipfilet", match: /kipfilet/, maten: {}, voeding: [120, 22.5, 0, 2.6], allergenen: [], soort: ["kip"], toon: "", ah: 533079, prijs: { ah: [7.99, 600], jumbo: [7.53, 600], lidl: [8.22, 600, 1], dirk: [5.49, 360] } },
  { id: "kipdij", naam: "Kipdijfilet", match: /kip(pen)?dijfilet/, maten: {}, voeding: [121, 19.7, 0, 4.1], allergenen: [], soort: ["kip"], toon: "", ah: 197231, prijs: { ah: [6.24, 480], jumbo: [4.71, 380], lidl: [4.89, 400], dirk: [7.29, 585] } },
  { id: "kippendij", naam: "Kippendijen of drumsticks", match: /kippen(dij|poot|pot|bout)|kippendijen/, maten: { "": 200 }, voeding: [113, 12.7, 0.1, 6.4], allergenen: [], soort: ["kip"], toon: "", ah: 531878, prijs: { ah: [6.19, 1000], jumbo: [6.67, 1000], lidl: [4.59, 1000, 1], dirk: [5.49, 1000] } },
  { id: "stoofvlees", naam: "Runderstoofvlees", match: /stoofvlees/, maten: {}, voeding: [128, 21.8, 0.2, 4.5], allergenen: [], soort: ["rund"], toon: "", ah: 187574, prijs: { ah: [11.29, 720], jumbo: [13.23, 700], lidl: [10.96, 700], dirk: [12.99, 900] } },
  { id: "biefstuk", naam: "Biefstuk", match: /biefstuk/, maten: { "": 150 }, voeding: [131, 22.1, 0, 4.1], allergenen: [], soort: ["rund"], toon: "", ah: 123836, prijs: { ah: [7.51, 260], jumbo: [9.99, 300], lidl: [9.33, 300, 1], dirk: [9.33, 300, 1] } },
  { id: "varkenshaas", naam: "Varkenshaas", match: /varkenshaas/, maten: {}, voeding: [109, 20.9, 0, 2.2], allergenen: [], soort: ["varken"], toon: "", ah: 4044, prijs: { ah: [4.39, 400, 1], jumbo: [4.13, 400, 1], lidl: [6.49, 400], dirk: [5.39, 300] } },
  { id: "schouder", naam: "Schouderkarbonade of procureur", match: /varkensschouder|speklap/, maten: {}, voeding: [133, 17.6, 0, 6.4], allergenen: [], soort: ["varken"], toon: "", ah: 232141, prijs: { ah: [5.29, 600, 1], jumbo: [3.78, 420, 1], lidl: [5.59, 800], dirk: [6.99, 875] } },
  { id: "zalm", naam: "Zalmfilet", match: /zalm/, maten: { "": 125 }, voeding: [208, 20.4, 0, 13.4], allergenen: ["vis"], soort: ["vis"], toon: "", ah: 135757, prijs: { ah: [4.59, 250], jumbo: [4.49, 250], lidl: [4.99, 250], dirk: [5.99, 250] } },
  { id: "witvis", naam: "Koolvisfilet of andere witvis", match: /kabeljauw|witvis/, maten: { "": 125 }, voeding: [82, 17.8, 0, 0.7], allergenen: ["vis"], soort: ["vis"], toon: "", ah: 39826, prijs: { ah: [2.69, 400], jumbo: [3.19, 675], lidl: [2.79, 400], dirk: [2.65, 400] } },
  { id: "garnaal", naam: "Garnalen", match: /garnalen/, maten: {}, voeding: [71, 13.6, 0.9, 1], allergenen: ["schaaldieren"], soort: ["vis"], toon: "", ah: 371595, prijs: { ah: [4.99, 225], jumbo: [5.19, 225], lidl: [4.65, 225, 1], dirk: [7.55, 450] } },
  { id: "ei", naam: "Eieren", match: /^ei(eren)?$|eidooier/, maten: { "": 55 }, voeding: [126, 11.1, 0.6, 8.4], allergenen: ["ei"], soort: [], toon: "", ah: 588275, prijs: { ah: [3.19, 660], jumbo: [3.39, 660], lidl: [1.59, 330], dirk: [2.95, 660] } },
  { id: "tofu", naam: "Tofu", match: /taho|tofu/, maten: {}, voeding: [76, 8.1, 1.9, 4.8], allergenen: ["soja"], soort: [], toon: "", ah: 564897, prijs: { ah: [1.35, 325], jumbo: [1.99, 550], lidl: [1.3, 360], dirk: [2.19, 450] } },
  { id: "griekseyoghurt", naam: "Griekse yoghurt", match: /griekse yoghurt/, maten: {}, voeding: [97, 9, 4, 5], allergenen: ["melk"], soort: [], toon: "", ah: 575462, prijs: { ah: [2.69, 500], jumbo: [2.79, 500], lidl: [1.79, 500], dirk: [2.99, 500] } },
  { id: "yoghurt", naam: "Volle yoghurt", match: /yoghurt/, maten: {}, voeding: [61, 3.5, 4.7, 3.2], allergenen: ["melk"], soort: [], toon: "", ah: 1518, prijs: { ah: [1.69, 1000], jumbo: [1.35, 1000], lidl: [1.34, 1000], dirk: [1.38, 1000] } },
  { id: "kokosmelk", naam: "Kokosmelk", match: /kokosmelk/, maten: { "blik": 400, "blikken": 400 }, voeding: [197, 2, 2.8, 21.3], allergenen: [], soort: [], toon: "blik", ah: 317636, prijs: { ah: [2.39, 400], jumbo: [2.35, 400], lidl: [1.99, 400], dirk: [1.89, 400] } },
  { id: "gecondenseerd", naam: "Gecondenseerde melk", match: /gecondenseerde melk/, maten: { "blik": 397 }, voeding: [321, 7.9, 54.4, 8.7], allergenen: ["melk"], soort: [], toon: "blik", ah: 106580, prijs: { ah: [2.79, 397], jumbo: [2.95, 397], lidl: [2.81, 397, 1], dirk: [2.69, 397] } },
  { id: "kwark", naam: "Kwark", match: /kwark/, maten: {}, voeding: [72, 12.4, 2.7, 1], allergenen: ["melk"], soort: [], toon: "", ah: 130184, prijs: { ah: [1.79, 500], jumbo: [0.99, 500], lidl: [1.33, 500], dirk: [1.29, 500] } },
  { id: "melk", naam: "Halfvolle melk", match: /melk$/, maten: {}, voeding: [50, 3.3, 4.8, 2], allergenen: ["melk"], soort: [], toon: "", ah: 1525, prijs: { ah: [1.29, 1000], jumbo: [0.73, 1000], lidl: [1.57, 2000], dirk: [0.89, 1000] } },
  { id: "kookroom", naam: "Kookroom", match: /kookroom/, maten: {}, voeding: [191, 3, 2.8, 19.1], allergenen: ["melk"], soort: [], toon: "", ah: 509631, prijs: { ah: [0.99, 250], jumbo: [0.99, 250], lidl: [0.97, 250], dirk: [1.69, 200] } },
  { id: "zureroom", naam: "Zure room", match: /zure room/, maten: {}, voeding: [198, 2.4, 4.6, 19.4], allergenen: ["melk"], soort: [], toon: "", ah: 195849, prijs: { ah: [1.09, 200], jumbo: [1.19, 125], lidl: [0.94, 200], dirk: [0.59, 125] } },
  { id: "geraspt", naam: "Geraspte kaas", match: /geraspte (cheddar|kaas)|^cheddar$/, maten: { "plakken": 20, "plak": 20 }, voeding: [356, 24.9, 2.2, 27.4], allergenen: ["melk"], soort: [], toon: "", ah: 140101, prijs: { ah: [2.39, 200], jumbo: [3.39, 175], lidl: [2.29, 200], dirk: [5.39, 500] } },
  { id: "kaasblokjes", naam: "Jonge kaas", match: /kaasblokjes/, maten: {}, voeding: [356, 24.9, 2.2, 27.4], allergenen: ["melk"], soort: [], toon: "", ah: 444861, prijs: { ah: [2.39, 190], jumbo: [2.15, 190], lidl: [3.29, 400], dirk: [2.35, 190] } },
  { id: "parmezaan", naam: "Parmezaanse kaas of Grana Padano", match: /parmezaan|pecorino/, maten: {}, voeding: [392, 35.8, 3.2, 25.8], allergenen: ["melk"], soort: [], toon: "", ah: 462470, prijs: { ah: [3.89, 200], jumbo: [3.49, 150], lidl: [3.39, 200], dirk: [3.15, 150] } },
  { id: "feta", naam: "Feta", match: /^feta/, maten: {}, voeding: [264, 14.2, 4.1, 21.3], allergenen: ["melk"], soort: [], toon: "", ah: 462469, prijs: { ah: [2.35, 200], jumbo: [1.79, 200], lidl: [1.59, 200], dirk: [2.29, 200] } },
  { id: "boter", naam: "Roomboter", match: /^boter$|roomboter/, maten: {}, voeding: [717, 0.8, 0.1, 81.1], allergenen: ["melk"], soort: [], toon: "", ah: 429615, prijs: { ah: [2.39, 250], jumbo: [2.59, 250], lidl: [0.95, 250], dirk: [2.38, 250] } },
  { id: "kikkerdroog", naam: "Gedroogde kikkererwten", match: /gedroogde kikkererwten/, maten: {}, voeding: [378, 20.5, 63, 6], allergenen: [], soort: [], toon: "", ah: null, prijs: { ah: [1.74, 500, 1], jumbo: [1.99, 500], lidl: [1.74, 500, 1], dirk: [1.49, 500] } },
  { id: "kikkererwten", naam: "Kikkererwten", match: /kikkererwten/, maten: { "blik": 400, "blikken": 400 }, voeding: [83, 4.2, 13.7, 1.5], allergenen: [], soort: [], toon: "blik", ah: 167873, prijs: { ah: [0.99, 400], jumbo: [1.49, 380], lidl: [0.62, 400], dirk: [0.92, 410] } },
  { id: "kidney", naam: "Kidneybonen", match: /kidneybonen/, maten: { "blik": 400, "blikken": 400 }, voeding: [81, 5.2, 14.8, 0.4], allergenen: [], soort: [], toon: "blik", ah: 30428, prijs: { ah: [0.65, 400], jumbo: [1.19, 380], lidl: [0.62, 390], dirk: [0.61, 400] } },
  { id: "zwarteboon", naam: "Zwarte bonen", match: /zwarte bonen/, maten: { "blik": 400, "blikken": 400 }, voeding: [91, 6, 16.6, 0.3], allergenen: [], soort: [], toon: "blik", ah: 188265, prijs: { ah: [0.99, 400], jumbo: [1.49, 380], lidl: [0.89, 400, 1], dirk: [0.9, 400] } },
  { id: "mais", naam: "Maïs", match: /^ma[iï]s$/, maten: { "blik": 300, "blikken": 300 }, voeding: [57, 2, 12.2, 1], allergenen: [], soort: [], toon: "blik", ah: 800, prijs: { ah: [1.19, 340], jumbo: [1.1, 330], lidl: [1.05, 299], dirk: [1.85, 380] } },
  { id: "risotto", naam: "Risottorijst", match: /risottorijst|paellarijst/, maten: {}, voeding: [365, 7.1, 80, 0.7], allergenen: [], soort: [], toon: "", ah: 124193, prijs: { ah: [2.59, 500], jumbo: [1.95, 500], lidl: [1.86, 500], dirk: [1.59, 400] } },
  { id: "sushirijst", naam: "Sushirijst", match: /sushirijst|kleefrijst/, maten: {}, voeding: [365, 7.1, 80, 0.7], allergenen: [], soort: [], toon: "", ah: 583715, prijs: { ah: [2.49, 500], jumbo: [2.47, 500], lidl: [1.49, 500], dirk: [2.15, 500, 1] } },
  { id: "rijst", naam: "Rijst", match: /rijst$/, maten: {}, voeding: [365, 7.1, 80, 0.7], allergenen: [], soort: [], toon: "", ah: 421641, prijs: { ah: [1.99, 1000], jumbo: [1.69, 1000], lidl: [1.59, 1000], dirk: [2.05, 1000] } },
  { id: "macaroni", naam: "Macaroni", match: /macaroni/, maten: {}, voeding: [371, 13, 74.7, 1.5], allergenen: ["gluten"], soort: [], toon: "", ah: 375756, prijs: { ah: [0.55, 500], jumbo: [0.39, 500], lidl: [0.45, 500], dirk: [0.89, 1000] } },
  { id: "spaghetti", naam: "Spaghetti", match: /spaghetti/, maten: {}, voeding: [371, 13, 74.7, 1.5], allergenen: ["gluten"], soort: [], toon: "", ah: 543649, prijs: { ah: [0.99, 500], jumbo: [0.32, 500], lidl: [0.29, 500], dirk: [1.15, 1000] } },
  { id: "vermicelli", naam: "Vermicelli", match: /^vermicelli$/, maten: {}, voeding: [371, 13, 74.7, 1.5], allergenen: ["gluten"], soort: [], toon: "", ah: null, prijs: { ah: [0.79, 500, 1], jumbo: [0.79, 500], lidl: [0.79, 500], dirk: [0.79, 500, 1] } },
  { id: "lasagne", naam: "Lasagnebladen", match: /lasagnebladen/, maten: { "": 18 }, voeding: [371, 13, 74.7, 1.5], allergenen: ["gluten"], soort: [], toon: "", ah: null, prijs: { ah: [2.74, 500, 1], jumbo: [2.49, 250], lidl: [1.59, 500], dirk: [1.65, 500] } },
  { id: "mie", naam: "Mie", match: /^mie$|^noedels|eiernoedels/, maten: {}, voeding: [384, 14.2, 71.3, 4.4], allergenen: ["gluten", "ei"], soort: [], toon: "", ah: 944, prijs: { ah: [1.19, 500], jumbo: [1.19, 500], lidl: [1.99, 500], dirk: [1.18, 500] } },
  { id: "rijstnoedel", naam: "Rijstnoedels of mihoen", match: /rijstnoedels|rijstvermicelli|mihoen/, maten: {}, voeding: [364, 6, 80.2, 0.6], allergenen: [], soort: [], toon: "", ah: 553413, prijs: { ah: [1.49, 250], jumbo: [1.69, 250], lidl: [1.19, 200], dirk: [1.56, 250, 1] } },
  { id: "couscous", naam: "Couscous", match: /couscous/, maten: {}, voeding: [376, 12.8, 77.4, 0.6], allergenen: ["gluten"], soort: [], toon: "", ah: 525361, prijs: { ah: [1.29, 400], jumbo: [1.49, 400], lidl: [1.29, 500], dirk: [1.48, 500] } },
  { id: "bulgur", naam: "Bulgur", match: /bulgur/, maten: {}, voeding: [342, 12.3, 75.9, 1.3], allergenen: ["gluten"], soort: [], toon: "", ah: 202222, prijs: { ah: [2.89, 1000], jumbo: [1.35, 300], lidl: [2.1, 500, 1], dirk: [2.59, 500] } },
  { id: "linzenrood", naam: "Rode linzen", match: /rode linzen/, maten: {}, voeding: [358, 23.9, 63.1, 2.2], allergenen: [], soort: [], toon: "", ah: 469879, prijs: { ah: [1.99, 500], jumbo: [1.59, 500], lidl: [1.49, 500], dirk: [1.49, 500] } },
  { id: "linzengroen", naam: "Groene of bruine linzen", match: /(groene|bruine) linzen/, maten: {}, voeding: [352, 24.6, 63.4, 1.1], allergenen: [], soort: [], toon: "", ah: null, prijs: { ah: [1.66, 500, 1], jumbo: [1.99, 500], lidl: [1.49, 500], dirk: [1.49, 500] } },
  { id: "spliterwten", naam: "Spliterwten", match: /spliterwten/, maten: {}, voeding: [352, 23.8, 63.7, 1.2], allergenen: [], soort: [], toon: "", ah: 163791, prijs: { ah: [2.39, 500], jumbo: [1.99, 500], lidl: [0.99, 500], dirk: [0.99, 500] } },
  { id: "doperwten", naam: "Doperwten", match: /doperwt/, maten: {}, voeding: [77, 5.2, 13.6, 0.4], allergenen: [], soort: [], toon: "", ah: 838, prijs: { ah: [0.85, 350], jumbo: [0.99, 400], lidl: [0.75, 450], dirk: [0.68, 340] } },
  { id: "pita", naam: "Pitabroodjes", match: /pita/, maten: { "": 60 }, voeding: [275, 9.1, 55.7, 1.2], allergenen: ["gluten"], soort: [], toon: "", ah: 221858, prijs: { ah: [0.89, 600], jumbo: [0.75, 500], lidl: [0.74, 500], dirk: [0.78, 500] } },
  { id: "tortilla", naam: "Tortillawraps", match: /tortilla/, maten: { "": 46 }, voeding: [306, 8.2, 49.4, 8], allergenen: ["gluten"], soort: [], toon: "", ah: 136836, prijs: { ah: [0.95, 320], jumbo: [0.95, 370], lidl: [0.91, 320], dirk: [0.94, 320] } },
  { id: "burgerbrood", naam: "Hamburgerbroodjes", match: /hamburgerbroodjes/, maten: { "": 60 }, voeding: [279, 9.8, 50.1, 3.9], allergenen: ["gluten", "melk", "ei", "sesam", "soja"], soort: [], toon: "", ah: 564552, prijs: { ah: [1.99, 360], jumbo: [0.9, 240], lidl: [1.39, 300], dirk: [1.29, 240] } },
  { id: "pinda", naam: "Ongezouten pinda's", match: /pinda's/, maten: {}, voeding: [567, 25.8, 16.1, 49.2], allergenen: ["noten"], soort: [], toon: "", ah: 467588, prijs: { ah: [0.99, 250], jumbo: [0.78, 250], lidl: [0.88, 250, 1], dirk: [0.88, 250] } },
  { id: "pindakaas", naam: "Pindakaas", match: /pindakaas/, maten: {}, voeding: [598, 22.2, 22.3, 51.4], allergenen: ["noten"], soort: [], toon: "", ah: 1589, prijs: { ah: [2.49, 350], jumbo: [1.35, 600], lidl: [1.23, 600], dirk: [1.48, 600] } },
  { id: "tahin", naam: "Tahin", match: /tahin/, maten: {}, voeding: [595, 17, 21.2, 53.8], allergenen: ["sesam"], soort: [], toon: "", ah: 198150, prijs: { ah: [3.99, 290], jumbo: [3.49, 300], lidl: [2.49, 300], dirk: [3.99, 300] } },
  { id: "walnoot", naam: "Walnoten", match: /walnoten/, maten: {}, voeding: [654, 15.2, 13.7, 65.2], allergenen: ["noten"], soort: [], toon: "", ah: 397907, prijs: { ah: [2.99, 200], jumbo: [2.49, 200], lidl: [2.45, 200], dirk: [2.95, 200] } },
  { id: "amandel", naam: "Amandelen", match: /amandel/, maten: {}, voeding: [579, 21.1, 21.6, 49.9], allergenen: ["noten"], soort: [], toon: "", ah: 559295, prijs: { ah: [2.49, 110], jumbo: [3.99, 140], lidl: [1.99, 130], dirk: [2.35, 190] } },
  { id: "pijnboom", naam: "Pijnboompitten", match: /pijnboompitten/, maten: {}, voeding: [673, 13.7, 13.1, 68.4], allergenen: ["noten"], soort: [], toon: "", ah: 58339, prijs: { ah: [4.49, 65], jumbo: [4.99, 100], lidl: [1.99, 50], dirk: [3.49, 100] } },
  { id: "rozijnen", naam: "Rozijnen", match: /rozijn/, maten: {}, voeding: [299, 3.1, 79.2, 0.5], allergenen: [], soort: [], toon: "", ah: 164746, prijs: { ah: [1.69, 250], jumbo: [1.17, 250, 1], lidl: [0.79, 250], dirk: [3.09, 750] } },
  { id: "abrikoos", naam: "Gedroogde abrikozen", match: /gedroogde abrikoz/, maten: {}, voeding: [241, 3.4, 62.6, 0.5], allergenen: [], soort: [], toon: "", ah: 388601, prijs: { ah: [3.49, 250], jumbo: [5.79, 250], lidl: [1.59, 200], dirk: [2.49, 200] } },
  { id: "granaatappel", naam: "Granaatappel", match: /^granaatappel$/, maten: { "": 280 }, voeding: [42, 0.8, 9.3, 0.6], allergenen: [], soort: [], toon: "st", ah: 108021, prijs: { ah: [1.49, 280], jumbo: [1.79, 280], lidl: [1.59, 280], dirk: [1.62, 280, 1] } },
  { id: "citroen", naam: "Citroen", match: /^citroen(en)?$/, maten: { "": 100 }, voeding: [14, 0.6, 4.7, 0.1], allergenen: [], soort: [], toon: "st", ah: 230708, prijs: { ah: [0.69, 100], jumbo: [1.65, 500], lidl: [1.49, 500], dirk: [0.49, 100] } },
  { id: "limoen", naam: "Limoen", match: /^limoen(en)?$/, maten: { "": 70 }, voeding: [15, 0.3, 5.2, 0.1], allergenen: [], soort: [], toon: "st", ah: 231211, prijs: { ah: [0.69, 70], jumbo: [0.99, 210], lidl: [0.99, 210, 1], dirk: [0.99, 210] } },
  { id: "sinaasappel", naam: "Sinaasappel", match: /sinaasappel/, maten: { "": 200 }, voeding: [33, 0.6, 8.3, 0.1], allergenen: [], soort: [], toon: "st", ah: 96271, prijs: { ah: [2.95, 2000], jumbo: [2.69, 2000], lidl: [2.49, 2000], dirk: [2.71, 2000, 1] } },
  { id: "gember", naam: "Verse gember", match: /^gember$/, maten: { "cm": 6, "": 100 }, voeding: [72, 1.6, 16, 0.7], allergenen: [], soort: [], toon: "", ah: null, prijs: { ah: [0.6, 100, 1], jumbo: [0.6, 100, 1], lidl: [0.6, 100, 1], dirk: [0.6, 100] } },
  { id: "koriander", naam: "Verse koriander", match: /^koriander$/, maten: { "bosje": 15, "bosjes": 15, "takjes": 1, "": 15 }, voeding: [23, 2.1, 3.7, 0.5], allergenen: [], soort: [], toon: "bos", ah: 238968, prijs: { ah: [1.19, 15], jumbo: [1.32, 15, 1], lidl: [0.99, 15], dirk: [1.79, 15] } },
  { id: "peterselie", naam: "Verse peterselie", match: /peterselie/, maten: { "bosje": 25, "bosjes": 25, "takjes": 1, "": 25 }, voeding: [36, 3, 6.3, 0.8], allergenen: [], soort: [], toon: "bos", ah: 238970, prijs: { ah: [1.19, 30], jumbo: [1.35, 50], lidl: [0.99, 30], dirk: [0.99, 30] } },
  { id: "basilicum", naam: "Verse basilicum", match: /basilicum/, maten: { "bosje": 15, "blaadjes": 0.5, "": 15 }, voeding: [23, 3.1, 2.6, 0.6], allergenen: [], soort: [], toon: "bos", ah: 41172, prijs: { ah: [1.19, 15], jumbo: [1.35, 25], lidl: [0.66, 15], dirk: [0.99, 15] } },
  { id: "munt", naam: "Verse munt", match: /^munt$/, maten: { "bosje": 15, "blaadjes": 0.5, "": 15 }, voeding: [70, 3.8, 14.9, 0.9], allergenen: [], soort: [], toon: "bos", ah: 238969, prijs: { ah: [1.19, 15], jumbo: [1.59, 40], lidl: [0.99, 40], dirk: [1.79, 15] } },
  { id: "bieslook", naam: "Verse bieslook", match: /bieslook/, maten: { "bos": 15, "bosje": 15, "": 15 }, voeding: [30, 3.3, 4.3, 0.7], allergenen: [], soort: [], toon: "bos", ah: 238965, prijs: { ah: [1.19, 25], jumbo: [1.35, 30], lidl: [0.79, 20], dirk: [0.99, 25] } },
  { id: "currypasta", naam: "Groene of rode currypasta", match: /currypasta/, maten: { "el": 20 }, voeding: [100, 2, 12, 5], allergenen: ["schaaldieren"], soort: [], toon: "", ah: 581526, prijs: { ah: [0.99, 95], jumbo: [0.99, 95], lidl: [3.49, 70], dirk: [1.19, 70] } },
  { id: "witbrood", naam: "Witbrood", match: /wit brood/, maten: { "sneetje": 30, "sneetjes": 30 }, voeding: [266, 8.8, 49.4, 3.3], allergenen: ["gluten"], soort: [], toon: "", ah: 50856, prijs: { ah: [0.85, 400], jumbo: [0.85, 400], lidl: [1.09, 400], dirk: [0.79, 400] } },
];

/** Dingen die de meeste mensen al in huis hebben. Ze tellen niet mee in de prijs, wel in de voedingswaarde. */
// prettier-ignore
export const KAST: Kast[] = [
  { naam: "Zout en peper", match: /^zout$|^peper$|zwarte peper|peper en zout/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Olijfolie", match: /olijfolie/, voeding: [884, 0, 0, 100], allergenen: [] },
  { naam: "Sesamolie", match: /sesamolie/, voeding: [884, 0, 0, 100], allergenen: ["sesam"] },
  { naam: "Zonnebloemolie", match: /zonnebloemolie|^olie$/, voeding: [884, 0, 0, 100], allergenen: [] },
  { naam: "Bloem", match: /^bloem$/, voeding: [364, 10.3, 76.3, 1], allergenen: ["gluten"] },
  { naam: "Maizena", match: /maizena/, voeding: [381, 0.3, 91.3, 0.1], allergenen: [] },
  { naam: "Suiker", match: /suiker/, voeding: [387, 0, 100, 0], allergenen: [] },
  { naam: "Stroop", match: /stroop$/, voeding: [290, 0, 74.7, 0.1], allergenen: [] },
  { naam: "Honing", match: /honing/, voeding: [304, 0.3, 82.4, 0], allergenen: [] },
  { naam: "Azijn", match: /azijn/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Sojasaus", match: /sojasaus/, voeding: [53, 8.1, 4.9, 0.6], allergenen: ["soja", "gluten"] },
  { naam: "Ketjap manis", match: /ketjap/, voeding: [53, 8.1, 4.9, 0.6], allergenen: ["soja", "gluten"] },
  { naam: "Vissaus", match: /vissaus/, voeding: [35, 5.1, 3.6, 0], allergenen: ["vis"] },
  { naam: "Worcestersaus", match: /worcester/, voeding: [0, 0, 0, 0], allergenen: ["vis", "gluten"] },
  { naam: "Mosterd", match: /^mosterd$/, voeding: [60, 3.7, 5.8, 3.3], allergenen: ["mosterd"] },
  { naam: "Ketchup", match: /ketchup/, voeding: [101, 1, 27.4, 0.1], allergenen: [] },
  { naam: "Mayonaise", match: /mayonaise/, voeding: [680, 1, 0.6, 74.8], allergenen: ["ei"] },
  { naam: "Sambal", match: /sambal/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Paneermeel", match: /paneermeel/, voeding: [395, 13.3, 72, 5.3], allergenen: ["gluten"] },
  { naam: "Bouillonblokjes", match: /bouillon/, voeding: [8, 0.5, 0.6, 0.4], allergenen: ["gluten", "melk"] },
  { naam: "Rode of witte wijn", match: /wijn$/, voeding: [85, 0.1, 2.6, 0], allergenen: [] },
  { naam: "Sesamzaad", match: /sesamzaad/, voeding: [573, 17.7, 23.4, 49.7], allergenen: ["sesam"] },
  { naam: "Komijn", match: /komijn/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Kurkuma", match: /kurkuma/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Garam masala", match: /garam masala/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Paprikapoeder", match: /paprikapoeder/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Chilipoeder of chilivlokken", match: /chili(poeder|vlok)|pul biber|gedroogde rode peper/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Kerriepoeder", match: /kerrie(poeder)?$/, voeding: [0, 0, 0, 0], allergenen: ["mosterd"] },
  { naam: "Nootmuskaat", match: /nootmuskaat/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Italiaanse kruiden", match: /italiaanse kruiden/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Oregano", match: /oregano/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Tijm", match: /^tijm$/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Kaneel", match: /kaneel/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Laurierblad", match: /laurier/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Ketoembar", match: /ketoembar/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Piment", match: /^piment$/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Ras el hanout", match: /ras el hanout/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Shoarmakruiden", match: /shoarmakruiden/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Baharat", match: /baharat/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Cajunkruiden", match: /cajun/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Karwijzaad", match: /karwij/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Knoflookpoeder", match: /knoflookpoeder/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Gemberpoeder", match: /gemberpoeder/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Kruidnagel", match: /kruidnagel/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Kardemom", match: /kardemom/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Steranijs", match: /steranijs/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Mosterdzaad", match: /mosterdzaad/, voeding: [0, 0, 0, 0], allergenen: ["mosterd"] },
  { naam: "Gedroogde munt", match: /gedroogde munt/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Provençaalse kruiden", match: /proven/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Sumak", match: /sumak/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Saffraan", match: /saffraan/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Sichuanpeper", match: /sichuanpeper/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Bakpoeder", match: /bakpoeder/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Mirin", match: /mirin/, voeding: [0, 0, 0, 0], allergenen: [] },
  { naam: "Bier of bruiswater", match: /bier of bruiswater/, voeding: [0, 0, 0, 0], allergenen: ["gluten"] },
];
