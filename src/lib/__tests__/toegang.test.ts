import { describe, expect, it } from "vitest";
import { heeftSessie, moetInloggen, veiligPad, vraagtAccount } from "../toegang";

describe("wat kan zonder account", () => {
  it.each(["/", "/zoeken", "/recepten/ontdek", "/recepten/ontdek/laksa", "/weekmenu/vullen"])("%s is open", (p) => expect(moetInloggen(p)).toBe(false));
  it.each(["/recepten", "/recepten/nieuw", "/recepten/123", "/recepten/ontdekking", "/weekmenu", "/weekmenu/vullend", "/boodschappen", "/account", "/beheer", "/api/export"])("%s vraagt inloggen", (p) =>
    expect(moetInloggen(p)).toBe(true));
});

describe("de inlog-pop-up", () => {
  it.each(["/recepten/ontdek/laksa", "/gerecht/pasta", "/recept/1", "/kok/sam", "/recepten", "/weekmenu/vullen"])("komt bij een klik op %s", (p) => expect(vraagtAccount(p)).toBe(true));
  it.each(["/", "/zoeken", "/recepten/ontdek", "/over", "/privacy", "/voorbeeld", "/inloggen", "/registreren", "/r/abc"])("komt niet bij %s", (p) => expect(vraagtAccount(p)).toBe(false));

  it("herkent of je bent ingelogd", () => {
    expect(heeftSessie("taal=nl; sb-abc-auth-token=base64-x")).toBe(true);
    expect(heeftSessie("sb-abc-auth-token.0=base64-x; sb-abc-auth-token.1=y")).toBe(true);
    for (const c of ["", "taal=nl", "sb-abc-auth-token=", "sb-abc-auth-token-code-verifier=x"]) expect(heeftSessie(c)).toBe(false);
  });
});

describe("terug na inloggen", () => {
  it("gaat alleen naar onze eigen site", () => {
    expect(veiligPad("/weekmenu/vullen?week=2026-12-21")).toBe("/weekmenu/vullen?week=2026-12-21");
    for (const p of ["https://slecht.nl", "//slecht.nl", "/\\slecht.nl", "javascript:alert(1)", "/@slecht\n", "", null, undefined]) expect(veiligPad(p)).toBe("/recepten");
  });
});
