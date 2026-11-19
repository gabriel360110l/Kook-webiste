import { describe, expect, it } from "vitest";
import { cleanTitle, extractRecipeFromHtml } from "../recipe-parser";
import { isShortTikTokUrl, normalizeTikTokUrl } from "../tiktok";

const ld = (recipe: object) => `<html><head><script type="application/ld+json">${JSON.stringify(recipe)}</script></head><body></body></html>`;

describe("import: lastige sites", () => {
  it("splitst stappen die met nieuwe regels in één tekst staan", () => {
    const r = extractRecipeFromHtml(ld({ "@type": "Recipe", name: "Oliebollen", recipeIngredient: ["500 g bloem"], recipeInstructions: "Verwarm de melk.\n\n  Zeef de bloem.\nBak de bollen." }), "https://x.nl/r");
    expect(r?.steps).toEqual(["Verwarm de melk.", "Zeef de bloem.", "Bak de bollen."]);
  });

  it("splitst aan elkaar geplakte zinnen", () => {
    const r = extractRecipeFromHtml(ld({ "@type": "Recipe", name: "Wok", recipeIngredient: ["1 prei"], recipeInstructions: "Verwarm de oven voor op 200 graden.Verhit de olie in de wok." }), "https://x.nl/r");
    expect(r?.steps).toHaveLength(2);
  });

  it("decodeert dubbel gecodeerde tekens en zet de titel netjes", () => {
    const r = extractRecipeFromHtml(ld({ "@type": "Recipe", name: "Kip &amp;amp; rijst | Smulsite", recipeIngredient: ["1 kip"], recipeInstructions: ["Bak."] }), "https://x.nl/r");
    expect(r?.title).toBe("Kip & rijst");
  });

  it("pakt de tweede foto als de eerste leeg is, anders og:image", () => {
    const a = extractRecipeFromHtml(ld({ "@type": "Recipe", name: "A", image: ["", "https://x.nl/a.jpg"], recipeIngredient: ["1 ei"], recipeInstructions: ["Kook."] }), "https://x.nl/r");
    expect(a?.image_url).toBe("https://x.nl/a.jpg");
    const html = ld({ "@type": "Recipe", name: "B", recipeIngredient: ["1 ei"], recipeInstructions: ["Kook."] }).replace("<head>", '<head><meta property="og:image" content="/b.jpg">');
    expect(extractRecipeFromHtml(html, "https://x.nl/r")?.image_url).toBe("https://x.nl/b.jpg");
  });

  it("leest microdata (itemprop) als er geen JSON-LD is", () => {
    const html = `<div itemscope itemtype="https://schema.org/Recipe"><h1 itemprop="name">Koolrabi ovenschotel</h1>
      <ul><li itemprop="recipeIngredient">1 koolrabi</li><li itemprop="recipeIngredient">200 g geraspte kaas</li></ul>
      <div itemprop="recipeInstructions"><ol><li>Schil de koolrabi.</li><li>Bak 30 minuten in de oven.</li></ol></div></div>`;
    const r = extractRecipeFromHtml(html, "https://x.nl/r");
    expect(r?.title).toBe("Koolrabi ovenschotel");
    expect(r?.ingredients).toHaveLength(2);
    expect(r?.steps).toEqual(["Schil de koolrabi.", "Bak 30 minuten in de oven."]);
  });

  it("valt terug op koppen 'Ingrediënten' en 'Bereidingswijze' in gewone tekst", () => {
    const html = `<html><head><meta property="og:title" content="American pancakes"></head><body><article><h1>American pancakes</h1>
      <p><strong>Ingrediënten:</strong></p><ul><li>2 eieren</li><li>150 g zelfrijzend bakmeel</li></ul>
      <p><strong>Bereidingswijze:<br/></strong>Splits de eieren en klop de dooiers met de melk.</p><p>Bak kleine pannenkoekjes in een koekenpan.</p></article></body></html>`;
    const r = extractRecipeFromHtml(html, "https://x.nl/r");
    expect(r?.title).toBe("American pancakes");
    expect(r?.ingredients?.map((i) => i.name)).toEqual(["eieren", "zelfrijzend bakmeel"]);
    expect(r?.steps).toHaveLength(2);
  });

  it("haalt 'Recept voor' en 'recipe' van titels", () => {
    expect(cleanTitle("Recept voor Koolrabi ovenschotel")).toBe("Koolrabi ovenschotel");
    expect(cleanTitle("Chilli con carne recipe")).toBe("Chilli con carne");
  });
});

describe("TikTok-links", () => {
  it("herkent korte deel-links uit de app", () => {
    expect(isShortTikTokUrl("https://vm.tiktok.com/ZMabc123/")).toBe(true);
    expect(isShortTikTokUrl("https://www.tiktok.com/t/ZTabc/")).toBe(true);
    expect(isShortTikTokUrl("https://www.tiktok.com/@chef/video/7234567890123456789")).toBe(false);
  });
  it("weigert links van andere sites", () => {
    expect(normalizeTikTokUrl("https://tiktok.com.evil.nl/x")).toBeNull();
  });
});
