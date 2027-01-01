import { describe, expect, it, vi } from "vitest";
import { usernameProblem } from "../openbaar";
import { moetInloggen } from "../toegang";
import { MAX_TEKENS, toDutch } from "../translator";
import { fotoSoort, openbareFoto, webLink } from "../vertrouwd";
import { alsScript } from "../vindbaar";

describe("wat anderen invullen", () => {
  it("alleen gewone links", () => {
    expect(webLink("https://ah.nl")).toBe("https://ah.nl");
    for (const x of ["javascript:alert(1)", " https://x", "data:text/html,x", null]) expect(webLink(x)).toBe("");
  });
  it("openbare foto's alleen van onszelf", () => {
    const db = "https://abc.supabase.co";
    const eigen = `${db}/storage/v1/object/public/recipe-images/u/1.jpg`;
    expect(openbareFoto(eigen, db)).toBe(eigen);
    expect(openbareFoto("https://oud-adres.app/ontdek-foto/pad-thai", db)).toBe("/ontdek-foto/pad-thai");
    for (const x of ["https://spion.nl/a.gif", "https://abc.supabase.co.spion.nl/storage/v1/object/public/recipe-images/a.jpg", `${db}/storage/v1/object/public/recipe-images/../../x`, ""]) expect(openbareFoto(x, db)).toBe("");
  });
  it("herkent een echte foto aan de inhoud", () => {
    expect(fotoSoort(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(fotoSoort(new TextEncoder().encode("RIFF1234WEBPVP8 "))).toBe("image/webp");
    expect(fotoSoort(new TextEncoder().encode("<script>alert(1)</script>"))).toBeNull();
    expect(fotoSoort(new Uint8Array())).toBeNull();
  });
  it("een script in een naam blijft tekst", () => expect(alsScript({ name: "</script><script>alert(1)</script>" })).not.toContain("<"));
  it("niemand doet zich voor als Bietje", () => expect(usernameProblem("bietje")).not.toBeNull());
});

it("beheer en je eigen pagina's vragen om inloggen", () => {
  for (const p of ["/beheer", "/beheer/x", "/account", "/api/export", "/api/translate", "/recepten/123"]) expect(moetInloggen(p)).toBe(true);
});

it("een eindeloze tekst gaat niet naar de vertaaldienst", async () => {
  const vertaal = vi.fn();
  const stap = "Add the chopped onions and the garlic to the pan and cook for five minutes. ";
  const r = await toDutch({ title: "Onion soup", description: "", notes: "", ingredients: [], steps: [stap.repeat(Math.ceil(MAX_TEKENS / stap.length) + 1)] }, vertaal);
  expect(r.failed).toBe(true);
  expect(vertaal).not.toHaveBeenCalled();
});
