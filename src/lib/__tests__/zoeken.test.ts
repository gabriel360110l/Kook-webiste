import { describe, expect, it } from "vitest";
import { bestRated, buildIndex, dishGroups, searchGroups, sortByTime } from "../zoeken";

const raw = {
  recipes: [
    { id: "a1", title: "Stamppot boerenkool", category: "koken" as const, servings: 4, prep_minutes: 15, cook_minutes: 25, image_url: "", author: "sanne", ingredients: ["aardappelen", "boerenkool", "rookworst"], rating: "3.00", reviews: 2, score: "3.6" },
    { id: "a2", title: "Boerenkoolstamppot", category: "koken" as const, servings: 4, prep_minutes: 10, cook_minutes: 20, image_url: "", author: "piet", ingredients: ["boerenkool"], rating: "4.80", reviews: 9, score: "4.5" },
  ],
  links: [
    { url: "https://24kitchen.nl/recepten/boerenkool", title: "Boerenkoolstamppot met spekjes", source_type: "link", tiktok_author: null, saves: 3 },
    { url: "https://www.tiktok.com/@kokjan/video/1", title: "Boerenkool stamppot #fyp", source_type: "tiktok", tiktok_author: "kokjan", saves: 1 },
    { url: "javascript:alert(1)", title: "Slecht", source_type: "link", tiktok_author: null, saves: 1 },
  ],
};
const ontdek = [{ slug: "lasagne", title: "Lasagne", category: "koken" as const, servings: 4, prep_minutes: 20, cook_minutes: 40, ingredients: [{ name: "gehakt" }], photo: null }];

describe("zoeken", () => {
  const items = buildIndex(raw, ontdek);

  it("maakt linkkaartjes zonder inhoud en laat rare links weg", () => {
    const links = items.filter((i) => i.kind === "link");
    expect(links).toHaveLength(2);
    expect(links.every((l) => l.ingredients === null && l.image === "" && l.external)).toBe(true);
    expect(links.map((l) => l.source)).toEqual(["24kitchen.nl", "TikTok @kokjan"]);
  });

  it("zet de stamppotten bij elkaar, eigen recept eerst", () => {
    const groups = dishGroups(items);
    expect(groups[0].items).toHaveLength(4);
    expect(groups[0].items.map((i) => i.kind)).toEqual(["recept", "recept", "link", "link"]);
    expect(groups[0].items[2].saves).toBe(3);
  });

  it("zet het best beoordeelde recept bovenaan", () => {
    const g = dishGroups(items)[0];
    expect(g.items[0].id).toBe("a2");
    expect(g.items[0].rating).toBe(4.8);
    expect(bestRated(g.items)?.id).toBe("a2");
    expect(bestRated(items.filter((i) => i.kind === "link"))).toBeNull();
  });

  it("kan op tijd sorteren, zonder tijd achteraan", () => {
    const sorted = sortByTime(dishGroups(items)[0].items);
    expect(sorted[0].id).toBe("a2");
    expect(sorted.at(-1)?.minutes).toBeNull();
  });

  it("zoekt in naam en ingrediënten", () => {
    const groups = dishGroups(items);
    expect(searchGroups(groups, "stamppot").map((g) => g.key)).toEqual(["boerenkool-stamppot"]);
    expect(searchGroups(groups, "gehakt").map((g) => g.key)).toEqual(["lasagne"]);
    expect(searchGroups(groups, "")).toHaveLength(2);
  });
});
