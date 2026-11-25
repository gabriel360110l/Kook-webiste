import { describe, expect, it } from "vitest";
import { toolsFor, toolsInText } from "../keukenspullen";

const ids = (text: string) => toolsInText(text).map((t) => t.id);

describe("keukenspullen", () => {
  it("vindt spullen in de stappen", () => {
    expect(ids("Bak de ui in een koekenpan goudbruin.")).toContain("koekenpan");
    expect(ids("Pureer de soep met de staafmixer.")).toEqual(expect.arrayContaining(["staafmixer"]));
    expect(ids("Schep alles in een ovenschaal en rasp er kaas over.")).toEqual(expect.arrayContaining(["ovenschaal", "rasp"]));
    expect(ids("Roerbak de groente in de wok.")).toContain("wok");
    expect(ids("Giet de pasta af in een vergiet.")).toContain("vergiet");
    expect(ids("Vet een springvorm in.")).toContain("springvorm");
  });

  it("vindt niks in een stap zonder spullen", () => {
    expect(ids("Eet smakelijk!")).toEqual([]);
  });

  it("telt per ding hoeveel recepten het nodig hebben, meest gebruikt eerst", () => {
    const list = toolsFor([
      { id: "a", title: "Soep", steps: ["Snipper de ui.", "Pureer met de staafmixer."] },
      { id: "b", title: "Curry", steps: ["Snijd de kip in blokjes.", "Roerbak in de wok."] },
    ]);
    expect(list[0].tool.id).toBe("snijplank");
    expect(list[0].recipes.map((r) => r.title)).toEqual(["Soep", "Curry"]);
    expect(list.map((n) => n.tool.id)).toEqual(expect.arrayContaining(["staafmixer", "wok"]));
  });

  it("zonder recepten: de basis voor elke keuken", () => {
    const list = toolsFor([]);
    expect(list.length).toBeGreaterThan(5);
    expect(list.every((n) => n.tool.basic && n.recipes.length === 0)).toBe(true);
  });
});

import { SHOP, shopLink } from "../winkel";

describe("winkel", () => {
  it("heeft kopjes met spullen en unieke namen", () => {
    expect(SHOP.length).toBeGreaterThanOrEqual(5);
    const ids = SHOP.flatMap((c) => c.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("laat alleen echte https-links toe", () => {
    expect(shopLink({ id: "a", name: "A", tip: "" })).toBeNull();
    expect(shopLink({ id: "a", name: "A", tip: "", link: "javascript:alert(1)" })).toBeNull();
    expect(shopLink({ id: "a", name: "A", tip: "", link: "http://example.com" })).toBeNull();
    expect(shopLink({ id: "a", name: "A", tip: "", link: "https://example.com/pan" })).toBe("https://example.com/pan");
  });
});
