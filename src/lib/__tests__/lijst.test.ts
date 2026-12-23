import { describe, expect, it } from "vitest";
import { prijsLijst, productVoor, restjesBij, vergelijkLijst } from "../budget/lijst";
import { vindKast, vindProduct } from "../budget/gerecht";
import { WINKELS } from "../budget/types";
import { ONTDEK } from "../ontdek";
import { parseIngredientLine } from "../recipe-parser";

let n = 0;
const maak = (tekst: string, checked = false) => {
  const i = parseIngredientLine(tekst);
  return { id: String(++n), name: i.name || tekst, quantity: i.quantity, unit: i.unit, checked };
};
const lijst = (...t: string[]) => t.map((x) => maak(x));
const aantal = (tekst: string) => {
  const [i] = lijst(tekst);
  return prijsLijst([i], "ah").rijen.get(i.id)?.regel.aantal;
};

describe("prijzen op de boodschappenlijst", () => {
  it.each(["melk", "halfvolle melk", "2 uien", "300 g spaghetti", "tomatensaus", "kipfilet", "feta"])("kent %s", (x) => expect(productVoor(maak(x).name)).not.toBeNull());

  it.each(["tomatensoep", "tomatensap", "chocolademelk", "havermelk", "aardappelkroketjes", "sinaasappelsap", "kattenvoer zalm", "gerookte zalm", "tortillachips", "champignonroomsoep", "worteltaart", "spaghettisaus", "aardbeienyoghurt", "spinazie a la creme", "wc-papier", "zout"])(
    "geeft %s geen prijs", (x) => expect(productVoor(maak(x).name)).toBeNull());

  it("kent alles wat in onze eigen recepten staat", () => {
    const mist = ONTDEK.flatMap((r) => r.ingredients.map((i) => i.name)).filter((naam) => !vindKast(naam) && vindProduct(naam) && !productVoor(naam));
    // Karnemelk rekenen recepten als gewone melk, maar op je lijst is het iets anders.
    expect([...new Set(mist)]).toEqual(["karnemelk"]);
  });

  it("telt in hele verpakkingen", () => {
    expect(aantal("300 g spaghetti")).toBe(1);
    expect(aantal("900 g spaghetti")).toBe(2);
    expect(aantal("melk")).toBe(1);
    expect(aantal("2 pakken melk")).toBe(2);
    expect(aantal("3 courgettes")).toBe(3);
  });

  it("rekent hetzelfde product maar één keer", () => {
    const items = lijst("2 uien", "1 kg uien", "wc-papier");
    const p = prijsLijst(items, "ah");
    expect(p.rijen.get(items[0].id)?.bij).toBeNull();
    expect(p.rijen.get(items[1].id)?.bij).toBe(items[0].name);
    expect(p.rijen.has(items[2].id)).toBe(false);
    expect(p.open).toBeCloseTo(2 * 0.99);
  });

  it("verplaatst de prijs naar je mandje als je iets afvinkt", () => {
    const items = lijst("melk", "feta");
    const heel = prijsLijst(items, "jumbo");
    items[0].checked = true;
    const na = prijsLijst(items, "jumbo");
    expect(na.mandje).toBeGreaterThan(0);
    expect(na.open + na.mandje).toBeCloseTo(heel.open);
  });

  it("vergelijkt alle winkels, goedkoopste eerst", () => {
    const v = vergelijkLijst(lijst("melk", "feta", "2 uien", "300 g spaghetti"));
    expect(v).toHaveLength(WINKELS.length);
    expect(v.map((x) => x.prijs)).toEqual(v.map((x) => x.prijs).sort((a, b) => a - b));
  });

  it("rekent restjes met het pak van de winkel", () => {
    const items = lijst("300 g spaghetti", "feta");
    const r = restjesBij(items, prijsLijst(items, "ah"));
    expect(r).toEqual([expect.objectContaining({ product: "pasta", amount: 200, base: "g" })]);
  });
});
