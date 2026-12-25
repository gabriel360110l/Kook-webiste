import { describe, expect, it } from "vitest";
import { isTijdVoorTip, leesTips, naTip, plekVan, TIPS } from "../app-tips";

const NU = 1_800_000_000_000;
const leeg = leesTips(null, "2026-12-25", NU);

describe("wanneer Bietje opduikt", () => {
  it("niet meteen, wel na een paar pagina's of een paar minuten", () => {
    expect(isTijdVoorTip({ ...leeg, paginas: 1 }, NU)).toBe(false);
    expect(isTijdVoorTip({ ...leeg, paginas: TIPS.paginas }, NU)).toBe(true);
    expect(isTijdVoorTip(leeg, NU + TIPS.naMs)).toBe(true);
  });
  it("blijft daarna een tijdje weg", () => {
    const na = { ...naTip({ ...leeg, paginas: 3 }, "x", NU), paginas: 9 };
    expect(isTijdVoorTip(na, NU + TIPS.rustMs - 1)).toBe(false);
    expect(isTijdVoorTip(na, NU + TIPS.rustMs)).toBe(true);
  });
  it("komt maar een paar keer per dag, en de volgende dag weer", () => {
    const vol = { ...leeg, aantal: TIPS.perDag, paginas: 9 };
    expect(isTijdVoorTip(vol, NU + TIPS.rustMs)).toBe(false);
    expect(leesTips(JSON.stringify(vol), "2026-12-26", NU).aantal).toBe(0);
    expect(leesTips(JSON.stringify(vol), "2026-12-25", NU).aantal).toBe(TIPS.perDag);
  });
  it("kan tegen kapotte opslag en een klok die terugging", () => {
    for (const r of ["", "{", "[]", '{"dag":"2026-12-25","aantal":"veel"}']) expect(leesTips(r, "2026-12-25", NU).aantal).toBe(0);
    expect(leesTips(JSON.stringify({ laatst: NU + 1e9 }), "2026-12-25", NU).laatst).toBe(NU);
  });
});

describe("waar Bietje opduikt", () => {
  it.each([["/recepten", "mijn"], ["/recepten/ontdek", "ontdek"], ["/recepten/ontdek/laksa", "recept"], ["/recepten/123", "recept"], ["/recepten/in-huis", "huis"], ["/weekmenu", "week"], ["/boodschappen/keukenspullen", "lijst"], ["/zoeken", "zoek"]])("%s", (p, plek) => expect(plekVan(p)).toBe(plek));
  it.each(["/", "/recepten/nieuw", "/recepten/123/bewerken", "/weekmenu/vullen", "/account", "/privacy", "/inloggen", "/beheer"])("niet op %s", (p) => expect(plekVan(p)).toBeNull());
});
