import { describe, expect, it } from "vitest";
import { dishKey, dishWords, groupByDish, ingredientDiff, isDishKey, sourceName } from "../gerecht";

describe("gerecht herkennen", () => {
  it("haalt de kern uit een titel", () => {
    expect(dishWords("Oma's boerenkool stamppot met rookworst")).toEqual(["boerenkool", "stamppot"]);
    expect(dishWords("Makkelijke lasagne met spinazie")).toEqual(["lasagne"]);
    expect(dishWords("Snelle pasta carbonara | recept")).toEqual(["pasta", "carbonara"]);
    expect(dishWords("#stamppot #boerenkool #fyp")).toEqual(["stamppot", "boerenkool"]);
    expect(dishWords("Recept: Appeltaart")).toEqual(["appeltaart"]);
  });

  it("volgorde maakt niet uit", () => {
    expect(dishKey("Stamppot boerenkool")).toBe(dishKey("Boerenkool stamppot"));
    expect(dishKey("Stamppot boerenkool met worst")).toBe("boerenkool-stamppot");
  });

  it("kent andere namen voor hetzelfde gerecht", () => {
    expect(dishKey("Snert")).toBe(dishKey("Erwtensoep"));
    expect(dishKey("Pannenkoeken")).toBe(dishKey("Pannekoek"));
    expect(dishKey("Spaghetti bolognese")).toBe(dishKey("Pasta bolognaise"));
    expect(dishKey("Bolognese")).toBe(dishKey("Pasta bolognese"));
    expect(dishKey("Boerenkool met worst")).toBe(dishKey("Stamppot boerenkool"));
  });

  it("houdt verschillende gerechten uit elkaar", () => {
    expect(dishKey("Stamppot boerenkool")).not.toBe(dishKey("Stamppot zuurkool"));
    expect(dishKey("Lasagne")).not.toBe(dishKey("Appeltaart"));
    expect(dishKey("Kip tandoori")).not.toBe(dishKey("Kip kerrie"));
  });

  it("maakt veilige sleutels", () => {
    expect(isDishKey(dishKey("Crème brûlée!"))).toBe(true);
    expect(isDishKey("../geheim")).toBe(false);
    expect(dishKey("🍝🔥")).toBe("");
  });
});

describe("groeperen", () => {
  it("zet varianten bij elkaar, ook samengestelde woorden", () => {
    const titles = ["Stamppot boerenkool", "Boerenkoolstamppot met rookworst", "Oma's boerenkool", "Stamppot zuurkool", "Lasagne", "Lasagna al forno"];
    const groups = groupByDish(titles, (t) => t);
    const boerenkool = groups.find((g) => g.key === "boerenkool-stamppot");
    expect(boerenkool?.items).toHaveLength(3);
    expect(boerenkool?.name).toBe("Stamppot boerenkool");
    expect(groups.find((g) => g.key === "lasagne")?.items).toHaveLength(2);
    expect(groups).toHaveLength(3);
  });
});

describe("vergelijken", () => {
  it("laat zien wat alleen in één variant zit", () => {
    const diff = ingredientDiff([
      ["1 kg kruimige aardappelen", "500 g boerenkool", "1 rookworst"],
      ["aardappelen", "boerenkool", "150 g spekjes"],
    ]);
    expect(diff[0].filter((d) => d.unique).map((d) => d.name)).toEqual(["1 rookworst"]);
    expect(diff[1].filter((d) => d.unique).map((d) => d.name)).toEqual(["150 g spekjes"]);
  });

  it("toont de websitenaam", () => {
    expect(sourceName("https://www.24kitchen.nl/recepten/x")).toBe("24kitchen.nl");
    expect(sourceName("geen link")).toBe("");
  });
});
