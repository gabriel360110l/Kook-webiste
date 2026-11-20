import { describe, expect, it } from "vitest";
import { highlightStep } from "../highlight";

const bold = (text: string, names: string[]) => highlightStep(text, names).filter((p) => p.bold).map((p) => p.text);

describe("highlightStep", () => {
  const names = ["eieren", "zonnebloemolie", "basterdsuiker", "vanille extract", "zelfrijzend bakmeel", "zout", "kaneel", "wortels, geraspt", "walnoten"];
  it("maakt ingrediënten en temperaturen dik", () => {
    expect(bold("Verwarm de oven op 180 graden. Klop de eieren, zonnebloemolie, basterdsuiker en vanille extract door elkaar.", names))
      .toEqual(["180 graden", "eieren", "zonnebloemolie", "basterdsuiker", "vanille extract"]);
  });
  it("vindt meervoud en enkelvoud", () => {
    expect(bold("Snipper de uien en klop 1 ei los.", ["ui", "eieren"])).toEqual(["uien", "ei"]);
    expect(bold("Schep de geraspte wortels door het beslag.", names)).toEqual(["wortels"]);
  });
  it("pakt geen stukjes van andere woorden", () => {
    expect(bold("Zout de zoutjes niet. Ook geen bloemkool.", ["bloem"])).toEqual([]);
    expect(bold("Voeg zout toe.", names)).toEqual(["zout"]);
  });
  it("splitst 'zout en peper'", () => {
    expect(bold("Breng op smaak met peper en zout.", ["zout en peper"])).toEqual(["peper", "zout"]);
  });
  it("herkent ook °C", () => {
    expect(bold("Bak op 200°C of 180 °C.", [])).toEqual(["200°C", "180 °C"]);
  });
  it("laat de tekst heel", () => {
    const text = "Zeef het zelfrijzend bakmeel erbij en voeg zout en kaneel toe.";
    expect(highlightStep(text, names).map((p) => p.text).join("")).toBe(text);
  });
});
