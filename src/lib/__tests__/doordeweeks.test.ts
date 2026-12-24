import { describe, expect, it } from "vitest";
import { ONTDEK_GERECHTEN } from "../budget";
import { GOEDKOOP, isGoedkoop, ONTDEK_PRIJS, prijsPerPersoon } from "../budget/prijs";
import { laagste, kandidaten } from "../budget/reken";
import { STANDAARD, WINKELS } from "../budget/types";
import { ontleed, vindKast, vindProduct } from "../budget/gerecht";
import { parseOntdek, REGIONS } from "../ontdek";
import { DOORDEWEEKS } from "../ontdek/doordeweeks";
import { FOTOS } from "../ontdek/fotos";

const NIEUW = REGIONS.flatMap((r) => parseOntdek(DOORDEWEEKS[r.id], r.id));

describe("doordeweekse gerechten", () => {
  it("kennen we helemaal: elk ingrediënt heeft een prijs", () => {
    expect(NIEUW.length).toBeGreaterThanOrEqual(40);
    for (const r of NIEUW) expect(ontleed(r.ingredients, r.servings).onbekend, r.slug).toEqual([]);
  });

  it("kosten nooit meer dan € 3,50 per persoon, en de helft hoogstens ruim € 2", () => {
    const prijzen = NIEUW.map((r) => ONTDEK_PRIJS.get(r.slug)!).sort((a, b) => a - b);
    expect(prijzen.at(-1)).toBeLessThan(3.5);
    expect(prijzen[Math.floor(prijzen.length / 2)]).toBeLessThan(2.25);
  });

  it("hebben bijna allemaal een foto met een vrije licentie", () => {
    const met = NIEUW.filter((r) => FOTOS[r.slug]);
    expect(met.length).toBeGreaterThanOrEqual(NIEUW.length - 1);
    for (const r of met) {
      expect(FOTOS[r.slug].license, r.slug).toMatch(/^(CC0|CC BY(-SA)? [\d.]+|Public domain)$/);
      expect(FOTOS[r.slug].artist, r.slug).not.toBe("");
    }
  });

  it("hebben een dieet dat klopt met wat erin zit", () => {
    for (const r of NIEUW) {
      const o = ontleed(r.ingredients, r.servings);
      const vlees = o.soorten.some((s) => s !== "vis");
      const vis = o.soorten.includes("vis");
      if (vlees) expect(r.diet, r.slug).toBe("vlees");
      else if (vis) expect(r.diet, r.slug).toBe("vis");
      else expect(["vega", "vegan"], r.slug).toContain(r.diet);
      const dier = r.ingredients.some((i) => /\b(ei|eieren|melk|kaas|roomkaas|yoghurt|boter|kookroom|zure room|honing|pesto|mie)\b/i.test(i.name));
      if (r.diet === "vegan") expect(dier, r.slug).toBe(false);
    }
  });
});

describe("nieuwe producten", () => {
  const id = (naam: string) => vindProduct(naam)?.id ?? vindKast(naam)?.naam ?? null;
  it("herkent ze in een ingrediënt", () => {
    for (const [naam, wat] of [["appels, geschild en in stukken", "appel"], ["appelmoes", "appelmoes"], ["achterham, in plakken", "ham"], ["tonijn, uitgelekt", "tonijn"], ["groene pesto", "pesto"], ["witte bonen (800 g)", "wittebonen"], ["kerriepoeder", "Kerriepoeder"], ["stroop", "Stroop"]])
      expect(id(naam), naam).toBe(wat);
  });
  it("haalt niks door elkaar: liever geen prijs dan een verkeerde", () => {
    expect(id("aardappels, in blokjes")).toBe("aardappel");
    expect(id("sinaasappel")).toBe("sinaasappel");
    for (const naam of ["hamlap", "hamburger", "parmaham", "tonijnsteak", "granaatappelpitten", "appelsap", "stroopwafels", "kerriepasta"]) expect(id(naam), naam).toBeNull();
  });
});

describe("prijs per persoon", () => {
  it("is het gemiddelde van de vier winkels", () => {
    const g = ONTDEK_GERECHTEN.find((x) => x.id === "ontdek:aglio-olio")!;
    expect(prijsPerPersoon(g)).toBeGreaterThan(0.3);
    expect(prijsPerPersoon(g)).toBeLessThan(1.5);
  });
  it("goedkoop is tot en met de grens, afgerond op centen", () => {
    expect(isGoedkoop(GOEDKOOP)).toBe(true);
    expect(isGoedkoop(GOEDKOOP + 0.004)).toBe(true);
    expect(isGoedkoop(GOEDKOOP + 0.01)).toBe(false);
    expect(isGoedkoop(null)).toBe(false);
  });
});

describe("een week met een klein budget", () => {
  it("lukt bij elke winkel onder € 25 voor twee personen", () => {
    for (const w of WINKELS) expect(laagste(ONTDEK_GERECHTEN, { ...STANDAARD, winkel: w.id })!, w.id).toBeLessThan(25);
  });
  it("heeft ook zonder vlees volop keuze", () => {
    expect(kandidaten(ONTDEK_GERECHTEN, { ...STANDAARD, dieet: "vega" }).length).toBeGreaterThan(28);
  });
});
