import { describe, expect, it } from "vitest";
import { aisleFor, matchesPantry, normalizeName, planMerge, scaleIngredients } from "../shopping";
import { addDays, mondayOf, weekLabel } from "../week";

describe("boodschappen", () => {
  it("zet dingen in het goede vak", () => {
    expect(aisleFor("rode ui")).toBe("groente");
    expect(aisleFor("kipfilet")).toBe("vlees");
    expect(aisleFor("kookroom")).toBe("zuivel");
    expect(aisleFor("kokosmelk")).toBe("voorraad");
    expect(aisleFor("spaghetti")).toBe("voorraad");
    expect(aisleFor("zwarte peper")).toBe("kruiden");
    expect(aisleFor("rode peper")).toBe("groente");
    expect(aisleFor("bloemkool")).toBe("groente");
    expect(aisleFor("eieren")).toBe("zuivel");
    expect(aisleFor("bladerdeeg")).toBe("brood");
    expect(aisleFor("wasmiddel")).toBe("overig");
  });

  it("maakt namen gelijk voor het samenvoegen", () => {
    expect(normalizeName("Ui, fijngesnipperd")).toBe("ui");
    expect(normalizeName("verse basilicum (een handje)")).toBe("basilicum");
  });

  it("telt dezelfde dingen op en voegt nieuwe toe", () => {
    const plan = planMerge(
      [
        { id: "a", name: "ui", quantity: 1, unit: "", checked: false },
        { id: "b", name: "melk", quantity: 1, unit: "l", checked: true },
        { id: "c", name: "zout", quantity: null, unit: "", checked: false },
      ],
      [
        { name: "Ui, gesnipperd", quantity: 2, unit: "" },
        { name: "melk", quantity: 0.5, unit: "l" },
        { name: "zout", quantity: null, unit: "" },
        { name: "spaghetti", quantity: 200, unit: "g" },
        { name: "spaghetti", quantity: 200, unit: "g" },
      ],
    );
    expect(plan.updates).toEqual([{ id: "a", quantity: 3 }]);
    expect(plan.inserts.map((i) => [i.name, i.quantity, i.aisle])).toEqual([
      ["melk", 0.5, "zuivel"],
      ["spaghetti", 400, "voorraad"],
    ]);
  });

  it("rekent hoeveelheden om naar het aantal personen", () => {
    expect(scaleIngredients([{ name: "pasta", quantity: 400, unit: "g" }, { name: "zout", quantity: null, unit: "" }], 1.5)).toEqual([
      { name: "pasta", quantity: 600, unit: "g" },
      { name: "zout", quantity: null, unit: "" },
    ]);
  });

  it("herkent wat je in huis hebt", () => {
    expect(matchesPantry("kipfilet in blokjes", "kip")).toBe(true);
    expect(matchesPantry("zilvervliesrijst", "rijst")).toBe(true);
    expect(matchesPantry("2 rode paprika's", "paprika")).toBe(true);
    expect(matchesPantry("tomaten", "tomaat")).toBe(true);
    expect(matchesPantry("1 tomaat", "tomaten")).toBe(true);
    expect(matchesPantry("2 uien", "ui")).toBe(true);
    expect(matchesPantry("fruit", "ui")).toBe(false);
    expect(matchesPantry("knoflook", "kip")).toBe(false);
  });
});

describe("weken", () => {
  it("vindt de maandag en maakt een nette naam", () => {
    expect(mondayOf("2026-11-19")).toBe("2026-11-16");
    expect(mondayOf("2026-11-16")).toBe("2026-11-16");
    expect(mondayOf("2026-11-22")).toBe("2026-11-16");
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(weekLabel("2026-11-16")).toBe("16 – 22 nov");
    expect(weekLabel("2026-11-30")).toBe("30 nov – 6 dec");
  });
});
