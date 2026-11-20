import { describe, expect, it } from "vitest";
import { fold, matchesSearch } from "../search";

describe("zoeken", () => {
  it("negeert accenten en hoofdletters", () => {
    expect(fold("Crème Brûlée")).toBe("creme brulee");
    expect(matchesSearch("Crème brûlée met vanille", "creme")).toBe(true);
    expect(matchesSearch("Pâté", "PATE")).toBe(true);
  });
  it("vindt woorden in elke volgorde", () => {
    expect(matchesSearch("Romige tomatenpasta met spinazie", "spinazie pasta")).toBe(true);
    expect(matchesSearch("Romige tomatenpasta met spinazie", "spinazie kip")).toBe(false);
  });
  it("lege zoekopdracht past altijd", () => {
    expect(matchesSearch("iets", "   ")).toBe(true);
  });
});
