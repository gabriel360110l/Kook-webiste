import { describe, expect, it } from "vitest";
import { findPack, formatAmount, leftovers, planPack, toBase } from "../verpakking";

describe("verpakkingen", () => {
  it("vindt het goede product", () => {
    expect(findPack("spaghetti")?.product).toBe("pasta");
    expect(findPack("Tomatenpuree")?.product).toBe("tomatenpuree");
    expect(findPack("kokosmelk")?.product).toBe("kokosmelk");
    expect(findPack("halfvolle melk")?.product).toBe("melk");
    expect(findPack("kookroom")?.product).toBe("kookroom");
    expect(findPack("ui")).toBeNull();
    expect(findPack("zout")).toBeNull();
  });

  it("rekent eenheden om", () => {
    expect(toBase(0.5, "kg", "g")).toBe(500);
    expect(toBase(2, "dl", "ml")).toBe(200);
    expect(toBase(2, "el", "g")).toBe(30);
    expect(toBase(3, "", "stuk")).toBe(3);
    expect(toBase(1, "snufje", "g")).toBeNull();
  });

  it("200 g spaghetti: koop 1 pak van 500 g, 300 g blijft over", () => {
    expect(planPack("spaghetti", 200, "g")).toMatchObject({ count: 1, size: 500, word: "pak", leftover: 300, fresh: false });
  });

  it("2 eetlepels tomatenpuree: 1 blikje van 70 g, 40 g over", () => {
    expect(planPack("tomatenpuree", 2, "el")).toMatchObject({ count: 1, size: 70, word: "blikje", leftover: 40, fresh: true });
  });

  it("kiest de maat met het minste restje", () => {
    expect(planPack("spaghetti", 900, "g")).toMatchObject({ count: 1, size: 1000, leftover: 100 });
    expect(planPack("kookroom", 300, "ml")).toMatchObject({ count: 3, size: 125, word: "pakken", leftover: 75 });
    expect(planPack("kookroom", 250, "ml")).toMatchObject({ count: 1, size: 250, leftover: 0 });
    expect(planPack("melk", 1, "l")).toMatchObject({ count: 1, size: 1000, leftover: 0 });
  });

  it("telt stuks, zoals eieren", () => {
    expect(planPack("eieren", 3, "")).toMatchObject({ count: 1, size: 6, word: "doos", leftover: 3 });
  });

  it("doet niks als het recept al een verpakking noemt of de maat onbekend is", () => {
    expect(planPack("tomatenblokjes", 1, "blik")).toBeNull();
    expect(planPack("kokosmelk", 1, "snufje")).toBeNull();
    expect(planPack("knoflook", 2, "teentjes")).toBeNull();
  });

  it("raadt zonder hoeveelheid de kleinste verpakking aan", () => {
    expect(planPack("kokosmelk", null, "")).toMatchObject({ count: 1, size: 200, leftover: 0 });
  });

  it("schrijft maten netjes", () => {
    expect(formatAmount(500, "g")).toBe("500 g");
    expect(formatAmount(1000, "g")).toBe("1 kg");
    expect(formatAmount(1500, "ml")).toBe("1,5 liter");
    expect(formatAmount(1, "stuk")).toBe("1 stuk");
  });

  it("telt restjes op per product, verse dingen eerst", () => {
    const list = leftovers([
      { name: "spaghetti", quantity: 200, unit: "g" },
      { name: "tomatenpuree", quantity: 1, unit: "el" },
      { name: "kookroom", quantity: 100, unit: "ml" },
      { name: "ui", quantity: 1, unit: "" },
    ]);
    expect(list.map((l) => [l.product, formatAmount(l.amount, l.base), l.fresh])).toEqual([
      ["kookroom", "25 ml", true],
      ["tomatenpuree", "55 g", true],
      ["pasta", "300 g", false],
    ]);
  });
});
