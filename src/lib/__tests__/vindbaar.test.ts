import { describe, expect, it } from "vitest";
import { getOntdek, ONTDEK } from "../ontdek";
import { SITE_URL } from "../site";
import { moetInloggen } from "../toegang";
import { alsScript, OPENBARE_PADEN, ontdekGegevens, receptGegevens, volledig } from "../vindbaar";

const kaal = { title: "Soep", description: "", servings: 2, prep_minutes: 10, cook_minutes: 20, ingredients: [{ quantity: 1.5, unit: "l", name: "water" }, { quantity: null, unit: "", name: "zout" }], steps: ["Kook het water."] };

describe("vindbaar in Google", () => {
  it("zet alleen pagina's in de lijst waar je zonder account bij kunt", () => {
    expect(OPENBARE_PADEN.filter(moetInloggen)).toEqual([]);
    expect(moetInloggen(`/recepten/ontdek/${ONTDEK[0].slug}`)).toBe(false);
  });

  it("schrijft tijden, porties en ingrediënten zoals schema.org ze wil", () => {
    expect(receptGegevens(kaal)).toMatchObject({ "@type": "Recipe", name: "Soep", recipeYield: "2", prepTime: "PT10M", cookTime: "PT20M", totalTime: "PT30M", recipeIngredient: ["1,5 l water", "zout"], recipeInstructions: [{ "@type": "HowToStep", text: "Kook het water." }] });
  });

  it("verzint geen totale tijd als er een ontbreekt", () => {
    expect(receptGegevens({ ...kaal, cook_minutes: null }).totalTime).toBeUndefined();
  });

  it("geeft elk recept uit Ontdek een naam, stappen en ingrediënten", () => {
    for (const r of ONTDEK) {
      const g = ontdekGegevens(r);
      expect(g.name && g.recipeIngredient.length && g.recipeInstructions.length && g.url, r.slug).toBeTruthy();
      // Voedingswaarde hoort in de app bij Plus en staat niet op de site, ook niet voor Google.
      expect(g, r.slug).not.toHaveProperty("nutrition");
    }
  });

  it("noemt bij de foto de maker en de licentie, met een volledig adres", () => {
    const r = getOntdek("shakshuka")!;
    expect(ontdekGegevens(r).image?.[0]).toMatchObject({ contentUrl: `${SITE_URL}${r.photo!.src}`, creditText: r.photo!.artist, license: r.photo!.licenseUrl });
    expect(volledig("/over")).toBe(`${SITE_URL}/over`);
  });

  it("laat tekst het script-blok niet afsluiten", () => {
    const uit = alsScript({ a: "</script><b>" });
    expect(uit).not.toContain("<");
    expect(JSON.parse(uit)).toEqual({ a: "</script><b>" });
  });
});
