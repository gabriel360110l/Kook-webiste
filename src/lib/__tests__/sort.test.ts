import { describe, expect, it } from "vitest";
import { sortRecipes } from "../sort";

const r = (title: string, created_at: string, prep: number | null, cook: number | null) => ({ title, created_at, prep_minutes: prep, cook_minutes: cook });
const list = [
  r("Pannenkoeken", "2026-11-01T10:00:00Z", 10, 20),
  r("appeltaart", "2026-11-03T10:00:00Z", 30, 60),
  r("Zonder tijd", "2026-11-02T10:00:00Z", null, null),
  r("Ei", "2026-10-01T10:00:00Z", 1, 6),
];

describe("sortRecipes", () => {
  it("zet nieuwste eerst", () => {
    expect(sortRecipes(list, "nieuwste").map((x) => x.title)).toEqual(["appeltaart", "Zonder tijd", "Pannenkoeken", "Ei"]);
  });
  it("sorteert A tot Z zonder op hoofdletters te letten", () => {
    expect(sortRecipes(list, "az").map((x) => x.title)).toEqual(["appeltaart", "Ei", "Pannenkoeken", "Zonder tijd"]);
  });
  it("zet snelste eerst en recepten zonder tijd achteraan", () => {
    expect(sortRecipes(list, "snelste").map((x) => x.title)).toEqual(["Ei", "Pannenkoeken", "appeltaart", "Zonder tijd"]);
  });
  it("past de originele lijst niet aan", () => {
    const copy = [...list];
    sortRecipes(list, "az");
    expect(list).toEqual(copy);
  });
});
