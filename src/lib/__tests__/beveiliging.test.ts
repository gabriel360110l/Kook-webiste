import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const dns = vi.hoisted(() => ({ adres: "93.184.216.34" }));
vi.mock("node:dns", () => ({ lookup: (_h: string, _o: unknown, cb: (e: null, a: { address: string; family: number }[]) => void) => cb(null, [{ address: dns.adres, family: 4 }]) }));

import { beveiligingsKoppen } from "../koppen";
import { usernameProblem } from "../openbaar";
import { assertPublicUrl, haal, isPrivateIp, safeFetchText } from "../safe-fetch";
import { moetInloggen } from "../toegang";
import { MAX_TEKENS, toDutch } from "../translator";
import { fotoSoort, openbareFoto, webLink } from "../vertrouwd";
import { alsScript } from "../vindbaar";

describe("links ophalen: nooit iets van de server zelf of een eigen netwerk", () => {
  it.each(["127.0.0.1", "10.1.2.3", "169.254.169.254", "172.31.0.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "::", "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:a9fe:a9fe", "64:ff9b::7f00:1", "2002:7f00:1::", "fd00::1", "fe90::1", "geen-ip"])("%s is intern", (ip) => expect(isPrivateIp(ip)).toBe(true));
  it.each(["93.184.216.34", "172.32.0.1", "8.8.8.8", "2a00:1450:400e:80e::200e", "::ffff:8.8.8.8"])("%s is openbaar", (ip) => expect(isPrivateIp(ip)).toBe(false));

  it.each(["http://[::ffff:127.0.0.1]/", "http://2130706433/", "http://0x7f.1/", "http://localhost./", "http://x.internal/", "file:///etc/passwd", "https://a:b@voorbeeld.nl/", "https://voorbeeld.nl:9001/"])("%s mag niet", (u) => expect(() => assertPublicUrl(u)).toThrow());
  it("een gewone link mag", () => expect(assertPublicUrl("https://voorbeeld.nl/recept?x=1").hostname).toBe("voorbeeld.nl"));

  it("een naam die naar een intern adres wijst, mag niet", async () => {
    dns.adres = "127.0.0.1";
    await expect(safeFetchText("http://onschuldig.nl/")).rejects.toThrow("Deze link wordt niet ondersteund.");
  });
});

describe("haal", () => {
  let server: Server;
  let basis = "";
  beforeAll(async () => {
    server = createServer((req, res) => {
      if (req.url === "/door") return res.writeHead(302, { location: "http://127.0.0.1/" }).end();
      if (req.url === "/groot") return res.writeHead(200, { "content-encoding": "gzip" }).end(gzipSync(Buffer.alloc(20_000_000, 97)));
      res.writeHead(200, { "content-encoding": "gzip" }).end(gzipSync("Crème brûlée"));
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    basis = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => void server.close());

  it("pakt een pagina uit", async () => expect((await haal(new URL(`${basis}/`), "text/html")).text).toBe("Crème brûlée"));
  it("volgt een doorverwijzing niet zelf", async () => expect(await haal(new URL(`${basis}/door`), "text/html")).toMatchObject({ status: 302, location: "http://127.0.0.1/" }));
  it("stopt bij een veel te grote pagina", async () => expect((await haal(new URL(`${basis}/groot`), "text/html")).text.length).toBeLessThanOrEqual(3_000_000));
});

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

it("de browser krijgt strenge regels mee", () => {
  const csp = beveiligingsKoppen("https://abc.supabase.co")[0].value;
  expect(csp).toContain("connect-src 'self' https://abc.supabase.co wss://abc.supabase.co;");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("unsafe-eval");
});
