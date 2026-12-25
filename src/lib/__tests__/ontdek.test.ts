import { describe, expect, it } from "vitest";
import { filterOntdek, getOntdek, ONTDEK, parseOntdek } from "../ontdek";
import { detectLanguage, recipeText } from "../translate";
import { matchesPantry, normalizeName, STAPLES } from "../shopping";

describe("Ontdek-recepten", () => {
  it("zijn er ruim genoeg, minstens 25 per werelddeel", () => {
    expect(ONTDEK.length).toBeGreaterThanOrEqual(140);
    for (const region of ["azie", "midden-oosten", "europa", "amerika"]) expect(ONTDEK.filter((r) => r.region === region).length).toBeGreaterThanOrEqual(25);
  });

  it("hebben elk een unieke naam en link", () => {
    expect(new Set(ONTDEK.map((r) => r.slug)).size).toBe(ONTDEK.length);
    expect(new Set(ONTDEK.map((r) => r.title.toLowerCase())).size).toBe(ONTDEK.length);
  });

  it("zijn compleet", () => {
    for (const r of ONTDEK) {
      expect(r.description, r.slug).not.toBe("");
      expect(r.ingredients.length, r.slug).toBeGreaterThanOrEqual(4);
      expect(r.steps.length, r.slug).toBeGreaterThanOrEqual(3);
      expect(r.ingredients.every((i) => i.name.trim().length > 1), r.slug).toBe(true);
      expect(r.prep_minutes ?? r.cook_minutes, r.slug).not.toBeNull();
    }
  });

  it("zeggen eerst dat je de oven moet voorverwarmen", () => {
    for (const r of ONTDEK) {
      const firstOven = r.steps.findIndex((s) => /\boven\b/i.test(s) && !/volgens de verpakking/.test(s));
      if (firstOven === -1) continue;
      expect(r.steps[firstOven], r.slug).toMatch(/verwarm de oven voor/i);
    }
  });

  it("zijn in het Nederlands", () => {
    for (const r of ONTDEK) expect(detectLanguage(recipeText(r)), r.slug).toBe("nl");
  });

  it("lezen hoeveelheden goed", () => {
    const pad = getOntdek("pad-thai")!;
    expect(pad.ingredients[0]).toEqual({ quantity: 200, unit: "g", name: "platte rijstnoedels" });
    expect(pad.servings).toBe(2);
    expect(pad.region).toBe("azie");
  });

  it("geeft een duidelijke fout bij een kapotte kop", () => {
    expect(() => parseOntdek("=== Fout | x", "europa")).toThrow();
    expect(() => parseOntdek("=== a | A | NL | koken | vis | 2 | 1 | 1\n- 1 ei\n1. Stap", "europa")).not.toThrow();
  });
});

describe("filterOntdek", () => {
  it("haalt vlees weg", () => {
    const list = filterOntdek(ONTDEK, { diet: "zonder-vlees" });
    expect(list.length).toBeGreaterThan(30);
    expect(list.some((r) => r.diet === "vlees")).toBe(false);
    expect(list.some((r) => r.diet === "vis")).toBe(true);
  });
  it("vegetarisch is zonder vis", () => {
    expect(filterOntdek(ONTDEK, { diet: "vega" }).every((r) => r.diet === "vega" || r.diet === "vegan")).toBe(true);
  });
  it("zoekt op naam, land en ingrediënt, zonder accenten", () => {
    expect(filterOntdek(ONTDEK, { query: "crepes" }).map((r) => r.slug)).toEqual(["crepes"]);
    expect(filterOntdek(ONTDEK, { query: "japan" }).length).toBeGreaterThanOrEqual(3);
    expect(filterOntdek(ONTDEK, { query: "kikkererwten", region: "midden-oosten" }).length).toBeGreaterThanOrEqual(4);
  });
});

describe("Wat kan ik maken? met Ontdek", () => {
  const fits = (have: string[]) =>
    ONTDEK.map((r) => {
      const needed = r.ingredients.map((i) => i.name).filter((n) => !STAPLES.test(normalizeName(n)));
      return { slug: r.slug, missing: needed.filter((n) => !have.some((h) => matchesPantry(n, h))).length, got: needed.filter((n) => have.some((h) => matchesPantry(n, h))).length };
    }).filter((r) => r.got > 0);
  it("vindt recepten bij wat je in huis hebt", () => {
    const res = fits(["kip", "rijst", "ui", "knoflook"]);
    expect(res.length).toBeGreaterThan(10);
    expect(res.map((r) => r.slug)).toContain("nasi-goreng");
  });
  it("zout en peper tellen als altijd in huis", () => {
    const zout = getOntdek("crepes")!.ingredients.find((i) => /zout/.test(i.name))!;
    expect(STAPLES.test(normalizeName(zout.name))).toBe(true);
  });
});
