import { describe, expect, it } from "vitest";
import { dietFlags, dietLabel } from "../diet";
import { activeFilterCount, cleanFolderName, emptyFilters, matchesFilters, withDiet } from "../recipe-filter";

describe("dietFlags", () => {
  it("vindt vlees, ook in samengestelde woorden", () => {
    for (const name of ["rundergehakt", "kipfilet", "Kippendijen", "ontbijtspek", "parmaham", "Lamsrack", "chorizo", "gelatine", "chicken thighs", "Döner"]) {
      expect(dietFlags([name]).meat, name).toBe(true);
    }
  });
  it("ziet geen vlees waar het niet is", () => {
    for (const name of ["champignons", "vleestomaat", "kippenei", "vegetarisch gehakt", "vegan kipstukjes", "spekkoek", "hamburgerbroodjes", "hertshoornzout", "prei", "groentebouillon"]) {
      expect(dietFlags([name]).meat, name).toBe(false);
    }
  });
  it("vindt vis", () => {
    for (const name of ["zalmfilet", "garnalen", "vissaus", "inktvis", "tonijn uit blik", "worcestersaus", "salmon", "tong"]) {
      expect(dietFlags([name]).fish, name).toBe(true);
    }
    expect(dietFlags(["tomaten"]).fish).toBe(false);
  });
  it("vindt zuivel maar niet plantaardige melk of pindakaas", () => {
    for (const name of ["roomboter", "slagroom", "Crème fraîche", "geraspte kaas", "melk", "Parmezaanse kaas", "butter"]) {
      expect(dietFlags([name]).dairy, name).toBe(true);
    }
    for (const name of ["kokosmelk", "havermelk", "pindakaas", "peanut butter", "cacaoboter", "sojayoghurt"]) {
      expect(dietFlags([name]).dairy, name).toBe(false);
    }
  });
  it("vindt ei maar niet prei", () => {
    expect(dietFlags(["2 eieren"]).egg).toBe(true);
    expect(dietFlags(["ei"]).egg).toBe(true);
    expect(dietFlags(["eidooiers"]).egg).toBe(true);
    expect(dietFlags(["mayonaise"]).egg).toBe(true);
    expect(dietFlags(["prei", "eggplant"]).egg).toBe(false);
  });
  it("geeft een naam aan de combinatie", () => {
    expect(dietLabel(new Set(["meat", "fish"]))).toBe("Vegetarisch");
    expect(dietLabel(new Set(["meat", "fish", "dairy", "egg"]))).toBe("Vegan");
    expect(dietLabel(new Set(["meat"]))).toBe(null);
  });
});

const base = { description: "", category: "koken" as const, favorite: false, prep_minutes: 10, cook_minutes: 10, ingredient_names: "" };
const items = [
  withDiet({ ...base, id: "1", title: "Spaghetti bolognese", ingredient_list: ["spaghetti", "rundergehakt"], ingredient_names: "spaghetti rundergehakt", cooked_count: 2, collection_ids: ["m1"] }),
  withDiet({ ...base, id: "2", title: "Pasta pesto", ingredient_list: ["pasta", "pesto", "Parmezaanse kaas"], ingredient_names: "pasta pesto Parmezaanse kaas", favorite: true }),
  withDiet({ ...base, id: "3", title: "Appeltaart", category: "bakken" as const, cook_minutes: 60, ingredient_list: ["appels", "roomboter", "eieren"], ingredient_names: "appels roomboter eieren", collection_ids: ["m1"] }),
  withDiet({ ...base, id: "4", title: "Zalm uit de oven", ingredient_list: ["zalmfilet", "citroen"], ingredient_names: "zalmfilet citroen" }),
];
const ids = (f: Partial<ReturnType<typeof emptyFilters>>) => items.filter((i) => matchesFilters(i, { ...emptyFilters(), ...f })).map((i) => i.id);

describe("matchesFilters", () => {
  it("toont alles zonder filters", () => expect(ids({})).toEqual(["1", "2", "3", "4"]));
  it("haalt vlees weg", () => expect(ids({ diet: new Set(["meat"]) })).toEqual(["2", "3", "4"]));
  it("vegetarisch haalt vlees en vis weg", () => expect(ids({ diet: new Set(["meat", "fish"]) })).toEqual(["2", "3"]));
  it("filtert op map", () => {
    expect(ids({ folder: "m1" })).toEqual(["1", "3"]);
    expect(ids({ folder: "gemaakt" })).toEqual(["1"]);
    expect(ids({ folder: "favorieten" })).toEqual(["2"]);
  });
  it("combineert map, soort, tijd en zoeken", () => {
    expect(ids({ folder: "m1", category: "bakken" })).toEqual(["3"]);
    expect(ids({ maxTime: 30 })).toEqual(["1", "2", "4"]);
    expect(ids({ query: "kaas" })).toEqual(["2"]);
  });
  it("telt actieve filters", () => {
    expect(activeFilterCount({ ...emptyFilters(), diet: new Set(["meat"]), maxTime: 30 })).toBe(2);
  });
  it("maakt mapnamen schoon", () => {
    expect(cleanFolderName("  Snel   doordeweeks ")).toBe("Snel doordeweeks");
    expect(cleanFolderName("x".repeat(80))).toHaveLength(60);
  });
});
