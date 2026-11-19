import { describe, expect, it } from "vitest";
import { extractRecipeFromHtml, formatQuantity, parseIngredientLine, parseIsoDuration } from "../recipe-parser";
import { findDurations } from "../timers";
import { normalizeTikTokUrl, tiktokVideoId } from "../tiktok";

describe("parseIsoDuration", () => {
  it("leest uren en minuten", () => {
    expect(parseIsoDuration("PT1H30M")).toBe(90);
    expect(parseIsoDuration("PT45M")).toBe(45);
    expect(parseIsoDuration("P0DT0H20M")).toBe(20);
  });
  it("geeft null bij onzin", () => {
    expect(parseIsoDuration("20 minuten")).toBeNull();
    expect(parseIsoDuration(undefined)).toBeNull();
    expect(parseIsoDuration("PT0M")).toBeNull();
  });
});

describe("parseIngredientLine", () => {
  it("splitst hoeveelheid, eenheid en naam", () => {
    expect(parseIngredientLine("250 g bloem")).toEqual({ quantity: 250, unit: "g", name: "bloem" });
    expect(parseIngredientLine("2 el olijfolie")).toEqual({ quantity: 2, unit: "el", name: "olijfolie" });
    expect(parseIngredientLine("1,5 liter melk")).toEqual({ quantity: 1.5, unit: "liter", name: "melk" });
  });
  it("snapt breuken en aan elkaar geschreven eenheden", () => {
    expect(parseIngredientLine("½ ui")).toEqual({ quantity: 0.5, unit: "", name: "ui" });
    expect(parseIngredientLine("1 1/2 kop suiker")).toEqual({ quantity: 1.5, unit: "kop", name: "suiker" });
    expect(parseIngredientLine("200g boter")).toEqual({ quantity: 200, unit: "g", name: "boter" });
  });
  it("laat regels zonder hoeveelheid heel", () => {
    expect(parseIngredientLine("zout en peper")).toEqual({ quantity: null, unit: "", name: "zout en peper" });
  });
  it("ziet een woord als 'g' niet als eenheid zonder getal", () => {
    expect(parseIngredientLine("3 eieren")).toEqual({ quantity: 3, unit: "", name: "eieren" });
  });
});

describe("formatQuantity", () => {
  it("rekent om en maakt nette breuken", () => {
    expect(formatQuantity(400, 1.5)).toBe("600");
    expect(formatQuantity(1, 0.5)).toBe("½");
    expect(formatQuantity(1, 1.25)).toBe("1¼");
    expect(formatQuantity(1.2, 1)).toBe("1,2");
    expect(formatQuantity(null)).toBe("");
  });
});

describe("extractRecipeFromHtml", () => {
  const html = `<html><head>
    <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":["Recipe"],
      "name":"Appeltaart &amp; slagroom","description":"<p>Lekker</p>","recipeYield":["8","8 stukken"],
      "prepTime":"PT30M","totalTime":"PT1H40M","image":[{"url":"/img/taart.jpg"}],"recipeCategory":"Gebak",
      "recipeIngredient":["300 g bloem","200 g boter","4 appels"],
      "recipeInstructions":[{"@type":"HowToSection","name":"Deeg","itemListElement":[{"@type":"HowToStep","text":"Meng de bloem en boter."}]},{"@type":"HowToStep","text":"Bak 70 minuten op 180 graden."}]}]}
    </script></head><body></body></html>`;

  it("haalt alle velden uit JSON-LD", () => {
    const r = extractRecipeFromHtml(html, "https://example.com/recept/appeltaart")!;
    expect(r.title).toBe("Appeltaart & slagroom");
    expect(r.description).toBe("Lekker");
    expect(r.servings).toBe(8);
    expect(r.prep_minutes).toBe(30);
    expect(r.cook_minutes).toBe(70);
    expect(r.category).toBe("bakken");
    expect(r.image_url).toBe("https://example.com/img/taart.jpg");
    expect(r.ingredients).toHaveLength(3);
    expect(r.steps).toEqual(["Meng de bloem en boter.", "Bak 70 minuten op 180 graden."]);
  });

  it("slaat kapotte JSON over en geeft null zonder recept", () => {
    expect(extractRecipeFromHtml('<script type="application/ld+json">{kapot</script>', "https://x.nl")).toBeNull();
  });
});

describe("findDurations", () => {
  it("vindt tijden in een stap", () => {
    expect(findDurations("Kook de pasta 10 minuten.")).toEqual([{ seconds: 600, label: "10 minuten" }]);
    expect(findDurations("Bak 1 uur en laat 15 min rusten").map((d) => d.seconds)).toEqual([3600, 900]);
    expect(findDurations("Oven 25-30 min").map((d) => d.seconds)).toEqual([1800]);
    expect(findDurations("Snijd de ui")).toEqual([]);
  });
});

describe("tiktok", () => {
  it("herkent TikTok-links en video-id's", () => {
    expect(normalizeTikTokUrl("https://www.tiktok.com/@kok/video/7234567890123456789?is_from=x")).toBe("https://www.tiktok.com/@kok/video/7234567890123456789");
    expect(normalizeTikTokUrl("https://evil.com/tiktok.com")).toBeNull();
    expect(normalizeTikTokUrl("https://nottiktok.com/x")).toBeNull();
    expect(tiktokVideoId("https://www.tiktok.com/@kok/video/7234567890123456789")).toBe("7234567890123456789");
  });
});
