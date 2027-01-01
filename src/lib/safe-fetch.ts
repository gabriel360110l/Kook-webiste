import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import net, { type LookupFunction } from "node:net";
import { pipeline, type Readable } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

const MAX_BYTES = 3_000_000;

// Adressen van eigen netwerken en de server zelf. Die mag een link nooit bereiken.
const INTERN = new net.BlockList();
for (const [ip, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]] as const)
  INTERN.addSubnet(ip, bits, "ipv4");
// Ook IPv6-vormen waar een IPv4-adres in verstopt zit (::/96, NAT64, 6to4, Teredo).
for (const [ip, bits] of [["::", 96], ["64:ff9b::", 96], ["64:ff9b:1::", 48], ["2001::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8]] as const)
  INTERN.addSubnet(ip, bits, "ipv6");

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) return INTERN.check(ip, "ipv4");
  if (!net.isIPv6(ip)) return true;
  // ::ffff:127.0.0.1 en ::ffff:7f00:1 zijn hetzelfde IPv4-adres; BlockList kijkt daar zelf doorheen.
  return INTERN.check(ip, "ipv6");
}

/** Controleert of een link er veilig uitziet. Het adres achter de naam kijken we na bij het verbinden zelf. */
export function assertPublicUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Dit is geen geldige link.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Alleen http- en https-links werken.");
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  // Een andere poort dan die van gewone websites hoort bijna altijd bij iets dat niet openbaar is.
  if (url.username || url.password || url.port || host === "localhost" || /\.(localhost|local|internal)$/.test(host) || (net.isIP(host) && isPrivateIp(host)))
    throw new Error("Deze link wordt niet ondersteund.");
  return url;
}

/**
 * Zoekt het adres op en weigert interne adressen. Dit gebeurt bij het verbinden zelf: wie eerst nakijkt en
 * daarna opnieuw opzoekt, kan de tweede keer een ander (intern) adres krijgen.
 */
export const veiligeLookup: LookupFunction = (host, options, klaar) => {
  dnsLookup(host, { ...options, all: true }, (err, adressen) => {
    if (err || !adressen.length) return klaar(new Error("Deze website kon niet gevonden worden."), "", 4);
    if (adressen.some((a) => isPrivateIp(a.address))) return klaar(new Error("Deze link wordt niet ondersteund."), "", 4);
    if (options.all) return klaar(null, adressen);
    klaar(null, adressen[0].address, adressen[0].family);
  });
};

interface Antwoord {
  status: number;
  location?: string;
  text: string;
}

/** Eén verzoek, zonder doorverwijzingen te volgen. Stopt na MAX_BYTES, ook als het ingepakt was. */
export function haal(url: URL, accept: string, lookup: LookupFunction = veiligeLookup): Promise<Antwoord> {
  return new Promise((goed, fout) => {
    const req = (url.protocol === "https:" ? https : http).request(
      url,
      {
        lookup,
        agent: false,
        signal: AbortSignal.timeout(10_000),
        headers: {
          Accept: accept,
          "Accept-Encoding": "gzip, deflate, br",
          "User-Agent": "Mozilla/5.0 (compatible; KookboekRecipeImporter/1.0)",
          "Accept-Language": "nl,en;q=0.8",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const stop = (text: string) => {
          goed({ status, location: res.headers.location, text });
          res.destroy();
        };
        if (status < 200 || status >= 300) return stop("");
        const soort = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const uitpakker = soort === "gzip" || soort === "x-gzip" ? createGunzip() : soort === "br" ? createBrotliDecompress() : soort === "deflate" ? createInflate() : null;
        const bron: Readable = uitpakker ? pipeline(res, uitpakker, () => {}) : res;
        const stukken: Buffer[] = [];
        let size = 0;
        bron.on("data", (stuk: Buffer) => {
          size += stuk.byteLength;
          if (size > MAX_BYTES) return stop(Buffer.concat(stukken).toString("utf8"));
          stukken.push(stuk);
        });
        bron.on("end", () => stop(Buffer.concat(stukken).toString("utf8")));
        bron.on("error", fout);
        res.on("error", fout);
      },
    );
    req.on("error", fout);
    req.end();
  });
}

const ONZE_FOUTEN = /^(Deze (website|link) |De website )/;

/** Haalt een pagina op met een tijdslimiet, maximaal 5 doorverwijzingen en een maximale grootte. */
export async function safeFetchText(raw: string, accept = "text/html"): Promise<{ text: string; finalUrl: string }> {
  let current = raw;
  for (let hop = 0; hop < 5; hop++) {
    const url = assertPublicUrl(current);
    const res = await haal(url, accept).catch((e: Error) => {
      if (e.name === "TimeoutError" || e.name === "AbortError") throw new Error("De website reageerde niet op tijd.");
      throw ONZE_FOUTEN.test(e.message) ? e : new Error("Deze website kon niet gevonden worden.");
    });
    if (res.status >= 300 && res.status < 400 && res.location) {
      current = new URL(res.location, url).toString();
      continue;
    }
    if (res.status < 200 || res.status >= 300) throw new Error(`De website gaf een fout (${res.status}).`);
    return { text: res.text, finalUrl: url.toString() };
  }
  throw new Error("Te veel doorverwijzingen.");
}
