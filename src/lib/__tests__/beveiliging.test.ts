import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { GRENZEN, magNog } from "../rem";
import { assertPublicUrl, isPrivateIp, veiligOphalen, veiligeAgent } from "../safe-fetch";

describe("links ophalen: nooit interne adressen", () => {
  it.each(["127.0.0.1", "10.1.2.3", "169.254.169.254", "172.31.0.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "::", "::ffff:127.0.0.1", "::ffff:7f00:1", "fd00::1", "fe90::1", "64:ff9b::7f00:1", "2002:7f00:1::"])("%s is intern", (ip) => expect(isPrivateIp(ip)).toBe(true));
  it.each(["8.8.8.8", "172.32.0.1", "76.76.21.21", "2606:4700::1111"])("%s is openbaar", (ip) => expect(isPrivateIp(ip)).toBe(false));
  it.each(["http://[::ffff:127.0.0.1]/", "http://2130706433/", "http://0x7f.1/", "http://localhost./", "file:///etc/passwd", "http://a:b@example.com/"])("weigert %s", async (u) => {
    await expect(assertPublicUrl(u)).rejects.toThrow();
  });

  it("controleert ook bij het verbinden en na een doorverwijzing", async () => {
    let bezocht = false;
    const server = createServer((req, res) => {
      if (req.url === "/door") bezocht = true;
      if (req.url === "/door") return res.writeHead(302, { Location: `http://127.0.0.1:${poort}/` }).end();
      res.writeHead(200, { "Content-Encoding": "gzip" }).end(gzipSync("soep"));
    });
    await new Promise<void>((r) => server.listen(0, r));
    const poort = (server.address() as AddressInfo).port;
    try {
      await expect(veiligOphalen(`http://localhost:${poort}/`)).rejects.toThrow();
      await expect(veiligOphalen(`http://127.0.0.1:${poort}/`)).rejects.toThrow();
      // Met een agent die alles goedvindt werkt ophalen gewoon.
      expect(await (await veiligOphalen(`http://localhost:${poort}/`, {}, veiligeAgent(() => false))).text()).toBe("soep");
      // De eerste keer mag, daarna is alles intern: de doorverwijzing wordt dus tegengehouden.
      await expect(veiligOphalen(`http://localhost:${poort}/door`, {}, veiligeAgent(() => bezocht))).rejects.toThrow();
      expect(bezocht).toBe(true);
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });
});

describe("rem op vaak proberen", () => {
  it("stopt na de grens, per persoon, en gaat later weer open", () => {
    const { keer, binnenMs } = GRENZEN.vertalen;
    for (let i = 0; i < keer; i++) expect(magNog("vertalen", "a", 1000)).toBe(true);
    expect(magNog("vertalen", "a", 1001)).toBe(false);
    expect(magNog("vertalen", "b", 1001)).toBe(true);
    expect(magNog("vertalen", "a", 1001 + binnenMs)).toBe(true);
  });
});
