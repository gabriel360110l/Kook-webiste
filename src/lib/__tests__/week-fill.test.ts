import { describe, expect, it } from "vitest";
import { fillWeek } from "../week-fill";

const days = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"];
const recipes = [
  { id: "a", category: "koken", favorite: true },
  { id: "b", category: "koken" },
  { id: "c", category: "bakken", favorite: true },
  { id: "d", category: "koken" },
];

describe("fillWeek", () => {
  it("vult alleen lege dagen vanaf vandaag", () => {
    const res = fillWeek(days, "2026-11-20", [{ day: "2026-11-21", recipeId: "b" }], recipes);
    expect(res.map((r) => r.day)).toEqual(["2026-11-20", "2026-11-22"]);
  });
  it("kiest geen bakrecepten en geen recepten die al gepland zijn", () => {
    const res = fillWeek(days, "2026-11-20", [{ day: "2026-11-21", recipeId: "b" }], recipes);
    for (const r of res) expect(["a", "d"]).toContain(r.recipe.id);
    expect(new Set(res.map((r) => r.recipe.id)).size).toBe(2);
  });
  it("zet favorieten eerst", () => {
    const res = fillWeek(days, "2026-11-16", [], recipes, () => 0.5);
    expect(res[0].recipe.id).toBe("a");
  });
  it("herhaalt pas als alles op is, en nooit twee dagen achter elkaar", () => {
    const res = fillWeek(days, "2026-11-16", [], recipes);
    expect(res).toHaveLength(7);
    for (let i = 1; i < res.length; i++) expect(res[i].recipe.id).not.toBe(res[i - 1].recipe.id);
  });
  it("doet niets zonder kookrecepten", () => {
    expect(fillWeek(days, "2026-11-16", [], [{ id: "c", category: "bakken" }])).toEqual([]);
  });
});
