import { describe, expect, it } from "vitest";
import { ONTDEK_GERECHTEN } from "../budget";
import { gram, maakGerecht, ontleed, vindKast, vindProduct, voedingPerPortie } from "../budget/gerecht";
import { PRODUCTEN } from "../budget/producten";
import { aanbevolen, aantalGerechten, ahLink, boodschappen, kandidaten, kosten, laagste, overDagen, prijsPerMaaltijd, vulWeek, wissel } from "../budget/reken";
import { STANDAARD, WINKELS, type Voorkeuren } from "../budget/types";
import { leesBewaard } from "../budget/voorkeuren";
import { parseIngredientLine } from "../recipe-parser";

const zaad = (n = 1) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const v = (deel: Partial<Voorkeuren> = {}): Voorkeuren => ({ ...STANDAARD, ...deel });
const ing = (...r: string[]) => r.map(parseIngredientLine);
const G = ONTDEK_GERECHTEN;

describe("ingrediënten herkennen", () => {
  it.each([
    ["1 citroen", "citroen"], ["40 g boter", "boter"], ["2 uien", "ui"], ["1 rode ui, in ringen", "rodeui"], ["1 ijsbergsla, in reepjes", "sla"],
    ["1 blik kokosmelk (400 ml)", "kokosmelk"], ["600 ml melk", "melk"], ["250 g platte rijstnoedels", "rijstnoedel"], ["500 g kipdijfilet, in stukjes", "kipdij"],
    ["150 g pindakaas", "pindakaas"], ["4 lente-uitjes, in ringetjes", "bosui"], ["200 g geraspte cheddar", "geraspt"],
  ])("%s wordt %s", (regel, id) => {
    const i = parseIngredientLine(regel);
    expect(vindKast(i.name)).toBeNull();
    expect(vindProduct(i.name)?.id).toBe(id);
  });

  it("houdt kruiden en azijn uit de buurt van verse producten", () => {
    expect(vindKast("gemberpoeder")?.naam).toBe("Gemberpoeder");
    expect(vindKast("rijstazijn")?.naam).toBe("Azijn");
    expect(vindKast("gerookt paprikapoeder")?.naam).toBe("Paprikapoeder");
  });

  it("rekent eenheden om", () => {
    expect(gram(2, "blikken", { blik: 400, blikken: 400 })).toBe(800);
    expect(gram(1.5, "kg", {})).toBe(1500);
    expect(gram(2, "", { "": 100 })).toBe(200);
    expect(gram(2, "zakken", {})).toBeNull();
  });

  it("geeft geen prijs of voeding als er iets onbekends in zit", () => {
    const i = ing("300 g rijst", "1 blik drakenfruit");
    expect(ontleed(i, 2).onbekend).toHaveLength(1);
    expect(voedingPerPortie(i, 2)).toBeNull();
    expect(maakGerecht({ id: "x", titel: "x", foto: "", minuten: null, porties: 2, ingredienten: i, stappen: [] })).toBeNull();
  });

  it("rekent voedingswaarde per portie uit", () => {
    // 200 g rijst = 730 kcal, voor 2 personen
    expect(voedingPerPortie(ing("200 g rijst"), 2)).toEqual({ kcal: 370, eiwit: 7, koolhydraten: 80, vet: 1 });
  });

  it("ziet vlees, vis en zuivel in eigen recepten", () => {
    const maak = (...r: string[]) => maakGerecht({ id: "x", titel: "Eten", foto: "", minuten: null, porties: 2, ingredienten: ing(...r), stappen: [] })?.dieet;
    expect(maak("300 g rijst", "200 g kipfilet")).toBe("vlees");
    expect(maak("300 g rijst", "2 el vissaus")).toBe("vis");
    expect(maak("300 g macaroni", "100 g feta")).toBe("vega");
    expect(maak("300 g rijst", "1 blik kikkererwten")).toBe("vegan");
  });
});

describe("prijslijst", () => {
  it("heeft bij elke winkel een geldige prijs en unieke namen", () => {
    expect(new Set(PRODUCTEN.map((p) => p.id)).size).toBe(PRODUCTEN.length);
    for (const p of PRODUCTEN) for (const w of WINKELS) {
      const [prijs, inhoud] = p.prijs[w.id];
      expect(prijs, `${p.id} ${w.id}`).toBeGreaterThan(0.2);
      expect(prijs, `${p.id} ${w.id}`).toBeLessThan(16);
      expect(inhoud, `${p.id} ${w.id}`).toBeGreaterThan(9);
    }
  });

  it("kent genoeg Ontdek-gerechten, met een normale hoeveelheid calorieën", () => {
    expect(G.length).toBeGreaterThan(50);
    for (const g of G) {
      expect(g.voeding.kcal, g.id).toBeGreaterThan(100);
      expect(g.voeding.kcal, g.id).toBeLessThan(1000);
    }
  });
});

describe("week vullen", () => {
  it("blijft binnen het budget, zonder dubbele gerechten", () => {
    for (let i = 1; i < 12; i++) {
      const k = vulWeek(G, v({ budget: 60 }), [], zaad(i))!;
      expect(k.binnenBudget).toBe(true);
      expect(k.prijs).toBeLessThanOrEqual(60);
      expect(new Set(k.gerechten.map((g) => g.id)).size).toBe(7);
      expect(kosten(overDagen(k.gerechten, v()), "dirk", 2)).toBeCloseTo(k.prijs);
    }
  });

  it("geeft het goedkoopste als het budget te laag is", () => {
    const k = vulWeek(G, v({ budget: 10 }), [], zaad())!;
    expect(k.binnenBudget).toBe(false);
    expect(k.prijs).toBeLessThan(laagste(G, v())! * 1.25);
  });

  it("laat vaste gerechten op hun plek staan", () => {
    const vast = G.find((g) => g.id === "ontdek:chili-con-carne")!;
    const k = vulWeek(G, v(), [null, null, vast], zaad(3))!;
    expect(k.gerechten[2]).toBe(vast);
    expect(k.gerechten.filter((g) => g === vast)).toHaveLength(1);
  });

  it("houdt zich aan dieet, allergie en apparaten", () => {
    expect(kandidaten(G, v({ dieet: "vegan" })).every((g) => g.dieet === "vegan")).toBe(true);
    expect(kandidaten(G, v({ dieet: "pesco" })).some((g) => g.dieet === "vlees")).toBe(false);
    expect(kandidaten(G, v({ zonder: ["gluten", "noten"] })).some((g) => g.allergenen.includes("gluten") || g.allergenen.includes("noten"))).toBe(false);
    expect(kandidaten(G, v({ apparaten: ["kookplaat"] })).some((g) => g.apparaten.includes("oven"))).toBe(false);
    expect(kandidaten(G, v({ soorten: ["kip"] })).some((g) => g.soorten.includes("rund"))).toBe(false);
    expect(kandidaten(G, v()).some((g) => g.id === "ontdek:hummus")).toBe(false);
  });

  it("kookt bij vooruit koken de helft, voor twee dagen", () => {
    const w = v({ vooruit: true, dagen: [0, 1, 2, 3, 4] });
    expect(aantalGerechten(w)).toBe(3);
    const k = vulWeek(G, w, [], zaad(5))!;
    const menu = overDagen(k.gerechten, w);
    expect(menu).toHaveLength(5);
    expect(menu[0]).toBe(menu[1]);
    expect(menu[1]).not.toBe(menu[2]);
  });

  it("valt niet om als er te weinig of geen gerechten zijn", () => {
    expect(vulWeek([], v())).toBeNull();
    expect(laagste([], v())).toBeNull();
    expect(vulWeek(G.slice(0, 2), v(), [], zaad())!.gerechten).toHaveLength(7);
    expect(wissel(G.slice(0, 1), v(), [G[0]], 0)).toBeNull();
  });

  it("wisselt één gerecht en laat de rest staan", () => {
    const k = vulWeek(G, v(), [], zaad(2))!;
    const na = wissel(G, v(), k.gerechten, 1, new Set(), zaad(4))!;
    expect(na[1]).not.toBe(k.gerechten[1]);
    expect(na.filter((g, i) => g === k.gerechten[i])).toHaveLength(6);
  });

  it("blijft bij wisselen binnen het budget, ook als je alles al zag", () => {
    const w = v({ budget: 60 });
    const k = vulWeek(G, w, [], zaad(6))!;
    const na = wissel(G, w, k.gerechten, 0, new Set(G.map((g) => g.id)), zaad(8))!;
    expect(kosten(overDagen(na, w), w.winkel, w.personen)).toBeLessThanOrEqual(60);
  });

  it("raadt een bedrag aan boven het laagste", () => {
    for (const personen of [1, 2, 4, 8]) expect(aanbevolen(G, v({ personen }))!).toBeGreaterThan(laagste(G, v({ personen }))!);
  });
});

describe("boodschappen", () => {
  const k = vulWeek(G, v(), [], zaad(9))!;
  it("koopt hele verpakkingen, genoeg voor iedereen", () => {
    for (const r of boodschappen(k.gerechten, "ah", 4)) expect(r.aantal * r.inhoud).toBeGreaterThanOrEqual(r.nodig - r.inhoud * 0.051);
  });
  it("de prijzen per maaltijd zijn samen het totaal", () => {
    expect(prijsPerMaaltijd(k.gerechten, "ah", 3).reduce((a, b) => a + b, 0)).toBeCloseTo(kosten(k.gerechten, "ah", 3));
  });
  it("maakt een link naar je AH-lijst met alleen cijfers", () => {
    const l = ahLink(boodschappen(k.gerechten, "ah", 2))!;
    expect(l.url).toMatch(/^https:\/\/www\.ah\.nl\/mijnlijst\/\/add-multiple\?p=\d+:\d+(&p=\d+:\d+)*$/);
    expect(ahLink([])).toBeNull();
  });
});

describe("bewaarde voorkeuren", () => {
  it("leest terug wat bewaard is", () => {
    const b = { voorkeuren: v({ personen: 8, zonder: ["noten"] }), week: { maandag: "2026-12-21", dagen: [1, 2], gerechten: ["ontdek:laksa", "ontdek:harira"], vast: ["ontdek:laksa"] } };
    expect(leesBewaard(JSON.stringify(b))).toEqual(b);
  });
  it("repareert rare waarden", () => {
    const b = leesBewaard(JSON.stringify({ voorkeuren: { winkel: "x", personen: 99, dagen: [9], budget: "veel", zonder: ["lucht"] }, week: { maandag: "gisteren", dagen: [1] } }))!;
    expect(b.voorkeuren).toEqual({ ...STANDAARD, personen: 8 });
    expect(b.week).toBeNull();
    expect(leesBewaard("{kapot")).toBeNull();
    expect(leesBewaard(null)).toBeNull();
  });
});
