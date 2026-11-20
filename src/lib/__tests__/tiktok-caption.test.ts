import { describe, expect, it } from "vitest";
import { parseCaption } from "../caption-recipe";
import { extractTikTokItem, pickSubtitle, vttToText } from "../tiktok";

// Ingekorte, echte TikTok-beschrijvingen (zo plat als TikTok ze teruggeeft).
const OVENSCHOTEL =
  "ITALIAANSE OVENSCHOTEL 🇮🇹 | Recept 👇 Deze heerlijke ovenschotel maakte ik voor mezelf klaar. 🍽 5 personen 💶 €3,25 per persoon Ingrediënten: - 1,4 kilo aardappelen  - 200 milliliter melk - 3 courgettes (900 gram) - peper en zout - 2 eetlepels olijfolie  Klaarmaken: 1. Schil, was en snijd de aardappels in stukken. 2. Kook de aardappelen in 20 minuten goed gaar. 3. Verwarm de oven voor op 180 graden. #ovenschotel #recept";
const KAPSALON =
  "KAPSALON! Next level deze!  Per persoon: Halve portie patat 250g lams shoarma ½ rode ui 50g oude kaas 2 el kwark 1 teen knoflook 1. Bak de knoflook in plakjes 2. Giet de olie en knoflook af 3. Zet in de oven voor 10 minuten op 180 graden #kapsalon";
const CAMEMBERT =
  "Camembert uit de oven 1 camembert 3 tenen knoflook, in plakjes 5 takjes rozemarijn  3 el honing Verwarm de oven voor op 180 graden. Zet de camembert in een ovenbestendig bakje of bord.  Snijd de camembert in en druk de plakjes knoflook in de inkepingen. #kaas #fyp ";
const NUMBERED_EN =
  "Easy Creamy Pasta  10 out of 10 !!! 1. 12 ounce dry pasta   2. One shallot sliced  3. 5 garlic cloves minced  4. 1/4 cup olive oil 1. Boil salt water and cook pasta.  2. Slice shallot and mince garlic.  3. Add olive oil to a pan. #pasta";
const TABS =
  "Ingrediënten – Simit met ei (voor 2 personen) \t•\t1 simit – in stukken \t•\t3 eieren \t•\t1–2 eetlepels roomboter Kruiden & smaakmakers: \t•\tZout – naar smaak Bereidingswijze: \t1.\tPan opbouwen: Leg de simit in een koude pan. \t2.\tEieren toevoegen: Breek de eieren.";
const CUSTARD =
  "Ben jij ook fan van custard cakejes? Recept voor 6 cakejes: Benodigdheden cakebeslag 125 gr bloem 100 gr roomboter  1 tl vanille aroma Snufje zout 2 eieren Benodigdheden custard: 250 ml melk 1 eidooier Begin met het maken van de custard. Meng alles goed door.";

describe("parseCaption", () => {
  it("haalt titel, personen, ingrediënten en stappen uit een recept met kopjes", () => {
    const r = parseCaption(OVENSCHOTEL);
    expect(r.title).toBe("Italiaanse ovenschotel");
    expect(r.servings).toBe(5);
    expect(r.ingredients).toEqual(["1,4 kilo aardappelen", "200 milliliter melk", "3 courgettes (900 gram)", "peper en zout", "2 eetlepels olijfolie"]);
    expect(r.steps).toHaveLength(3);
    expect(r.steps[2]).toBe("Verwarm de oven voor op 180 graden.");
    expect(r.description).toBe("Deze heerlijke ovenschotel maakte ik voor mezelf klaar. 🍽 5 personen 💶 €3,25 per persoon");
  });

  it("knipt een platte lijst op bij elke hoeveelheid", () => {
    const r = parseCaption(KAPSALON);
    expect(r.title).toBe("Kapsalon");
    expect(r.servings).toBe(1);
    expect(r.ingredients).toEqual(["Halve portie patat", "250g lams shoarma", "1/2 rode ui", "50g oude kaas", "2 el kwark", "1 teen knoflook"]);
    expect(r.steps).toEqual(["Bak de knoflook in plakjes", "Giet de olie en knoflook af", "Zet in de oven voor 10 minuten op 180 graden"]);
  });

  it("werkt ook zonder kopjes en zonder stapnummers", () => {
    const r = parseCaption(CAMEMBERT);
    expect(r.title).toBe("Camembert uit de oven");
    expect(r.ingredients).toEqual(["1 camembert", "3 tenen knoflook, in plakjes", "5 takjes rozemarijn", "3 el honing"]);
    expect(r.steps[0]).toMatch(/^Verwarm de oven voor op 180 graden\./);
    expect(r.steps.join(" ")).toContain("inkepingen");
  });

  it("herkent een genummerde ingrediëntenlijst gevolgd door genummerde stappen", () => {
    const r = parseCaption(NUMBERED_EN);
    expect(r.title).toBe("Easy Creamy Pasta");
    expect(r.ingredients).toEqual(["12 ounce dry pasta", "One shallot sliced", "5 garlic cloves minced", "1/4 cup olive oil"]);
    expect(r.steps).toEqual(["Boil salt water and cook pasta.", "Slice shallot and mince garlic.", "Add olive oil to a pan."]);
  });

  it("gaat om met tabs, opsommingstekens en tussenkopjes", () => {
    const r = parseCaption(TABS);
    expect(r.title).toBe("Simit met ei");
    expect(r.servings).toBe(2);
    expect(r.ingredients).toEqual(["1 simit – in stukken", "3 eieren", "1–2 eetlepels roomboter", "Zout – naar smaak"]);
    expect(r.steps).toEqual(["Pan opbouwen: Leg de simit in een koude pan.", "Eieren toevoegen: Breek de eieren."]);
  });

  it("voegt twee lijstjes samen en stopt bij de eerste zin", () => {
    const r = parseCaption(CUSTARD);
    expect(r.ingredients).toEqual(["125 gr bloem", "100 gr roomboter", "1 tl vanille aroma", "Snufje zout", "2 eieren", "250 ml melk", "1 eidooier"]);
    expect(r.steps[0]).toMatch(/^Begin met het maken van de custard\./);
  });

  it("geeft niets terug als er geen recept in staat", () => {
    const r = parseCaption("Eenmaal gemaakt, is dit een blijvertje! 🤤 Het recept vind je via de link in ons profiel #tortilla");
    expect(r.ingredients).toEqual([]);
    expect(r.steps).toEqual([]);
    expect(r.title).toBe("Eenmaal gemaakt, is dit een blijvertje");
  });
});

describe("TikTok-pagina", () => {
  const data = {
    __DEFAULT_SCOPE__: {
      "webapp.video-detail": {
        itemInfo: {
          itemStruct: {
            id: "7450153469391965462",
            desc: "Pasta! Ingrediënten: 200 g pasta",
            author: { uniqueId: "kok", nickname: "De Kok" },
            video: {
              cover: "https://p16.tiktokcdn.com/cover.jpg",
              subtitleInfos: [
                { LanguageCodeName: "eng-US", Url: "https://v16m-webapp.tiktokcdn.com/en", Format: "webvtt", Source: "ASR" },
                { LanguageCodeName: "nld-NL", Url: "https://v16m-webapp.tiktokcdn.com/nl", Format: "webvtt", Source: "ASR" },
              ],
            },
          },
        },
      },
    },
  };
  const html = `<html><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify(data)}</script></html>`;

  it("leest beschrijving, maker en ondertitels uit de pagina", () => {
    const item = extractTikTokItem(html)!;
    expect(item.id).toBe("7450153469391965462");
    expect(item.desc).toContain("200 g pasta");
    expect(item.author).toBe("kok");
    expect(item.authorName).toBe("De Kok");
    expect(pickSubtitle(item.subtitles)?.lang).toBe("nld-NL");
  });

  it("geeft null bij een pagina zonder video-gegevens", () => {
    expect(extractTikTokItem("<html>captcha</html>")).toBeNull();
  });

  it("maakt lopende tekst van ondertitels", () => {
    const vtt = "WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.500\nEerst de oven aan\n\n2\n00:00:01.500 --> 00:00:03.000\nEerst de oven aan\n\n00:00:03.000 --> 00:00:05.000\nop <c>180 graden</c>.";
    expect(vttToText(vtt)).toBe("Eerst de oven aan op 180 graden.");
  });
});
