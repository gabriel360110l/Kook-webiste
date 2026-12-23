import { describe, expect, it } from "vitest";
import { boodschappen, lijstTekst } from "../budget/reken";
import { ONTDEK_GERECHTEN } from "../budget";
import { vanafPrijzen, voorbeeldWeek } from "../budget/voorbeeld";

describe("startpagina", () => {
  it("geeft elke winkel een bedrag", () => {
    const w = vanafPrijzen();
    expect(w).toHaveLength(4);
    for (const x of w) expect(x.prijs).toBeGreaterThan(5);
  });

  it("toont elke dag een kloppende week", () => {
    const zien = new Set<string>();
    for (let d = 0; d < 12; d++) {
      const w = voorbeeldWeek(Date.UTC(2026, 11, 23 + d));
      expect(new Set(w.maaltijden.map((m) => m.gerecht.id)).size).toBe(7);
      expect(w.maaltijden.every((m) => m.gerecht.foto && m.gerecht.id.startsWith("ontdek:"))).toBe(true);
      expect(w.totaal).toBeLessThanOrEqual(50);
      expect(w.maaltijden.reduce((s, m) => s + m.prijs, 0)).toBeCloseTo(w.totaal, 1);
      zien.add(w.maaltijden.map((m) => m.gerecht.id).join());
    }
    expect(zien.size).toBeGreaterThan(8);
  });
});

it("zet de lijst om in gewone tekst", () => {
  const regels = boodschappen(ONTDEK_GERECHTEN.slice(0, 3), "ah", 2);
  const tekst = lijstTekst(regels, ["Zout"]).split("\n");
  expect(tekst).toHaveLength(regels.length + 1);
  expect(tekst.every((r) => /^- \S/.test(r))).toBe(true);
  expect(tekst.at(-1)).toBe("- Zout");
});
