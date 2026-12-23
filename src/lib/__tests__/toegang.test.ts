import { describe, expect, it } from "vitest";
import { moetInloggen, veiligPad } from "../toegang";

describe("wat kan zonder account", () => {
  it.each(["/", "/zoeken", "/recepten/ontdek", "/recepten/ontdek/laksa", "/weekmenu/vullen"])("%s is open", (p) => expect(moetInloggen(p)).toBe(false));
  it.each(["/recepten", "/recepten/nieuw", "/recepten/123", "/recepten/ontdekking", "/weekmenu", "/weekmenu/vullend", "/boodschappen", "/account", "/beheer", "/api/export"])("%s vraagt inloggen", (p) =>
    expect(moetInloggen(p)).toBe(true));
});

describe("terug na inloggen", () => {
  it("gaat alleen naar onze eigen site", () => {
    expect(veiligPad("/weekmenu/vullen?week=2026-12-21")).toBe("/weekmenu/vullen?week=2026-12-21");
    for (const p of ["https://slecht.nl", "//slecht.nl", "/\\slecht.nl", "javascript:alert(1)", "/@slecht\n", "", null, undefined]) expect(veiligPad(p)).toBe("/recepten");
  });
});
