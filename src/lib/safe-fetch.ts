import { lookup } from "node:dns/promises";
import { lookup as lookupCb } from "node:dns";
import net from "node:net";
import { Agent, buildConnector, fetch as undiciFetch } from "undici";

const MAX_BYTES = 3_000_000;

const INTERN = new net.BlockList();
for (const [ip, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) INTERN.addSubnet(ip, bits, "ipv4");
// Op IPv6 laten we alleen gewone internetadressen door (2000::/3), zonder de varianten waar een IPv4-adres in verstopt zit.
const IPV6_OPENBAAR = new net.BlockList();
IPV6_OPENBAAR.addSubnet("2000::", 3, "ipv6");
const IPV6_VERSTOPT = new net.BlockList();
IPV6_VERSTOPT.addSubnet("2002::", 16, "ipv6");
IPV6_VERSTOPT.addSubnet("2001::", 32, "ipv6");

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) return INTERN.check(ip, "ipv4");
  if (!net.isIPv6(ip)) return true;
  return !IPV6_OPENBAAR.check(ip, "ipv6") || IPV6_VERSTOPT.check(ip, "ipv6");
}

const GEWEIGERD = "Deze link wordt niet ondersteund.";

/**
 * Controleert het adres op het moment van verbinden, ook na een doorverwijzing. Alleen vooraf
 * kijken is niet genoeg: een website kan tussendoor naar een intern adres gaan wijzen.
 */
export function veiligeAgent(intern: (ip: string) => boolean = isPrivateIp): Agent {
  const verbind = buildConnector({
    timeout: 10_000,
    lookup: (host, opties, klaar) =>
      lookupCb(host, { ...opties, all: true }, (fout, adressen) => {
        if (fout) return klaar(fout, "", 0);
        if (!adressen.length || adressen.some((a) => intern(a.address))) return klaar(new Error(GEWEIGERD), "", 0);
        if (opties.all) return klaar(null, adressen);
        klaar(null, adressen[0].address, adressen[0].family);
      }),
  });
  return new Agent({
    connect(opties, klaar) {
      const host = opties.hostname.replace(/^\[|\]$/g, "");
      if (net.isIP(host) && intern(host)) return klaar(new Error(GEWEIGERD), null);
      verbind(opties, klaar);
    },
  });
}

const agent = veiligeAgent();

/** Zoals fetch, maar komt nooit bij interne adressen. Gebruik dit voor elke link die van een bezoeker komt. */
export function veiligOphalen(url: string | URL, init: { headers?: Record<string, string>; redirect?: "follow" | "manual"; signal?: AbortSignal } = {}, dispatcher: Agent = agent) {
  return undiciFetch(url, { ...init, dispatcher });
}

/** Controleert of een link veilig is om op te halen (geen interne adressen). */
export async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Dit is geen geldige link.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Alleen http- en https-links werken.");
  if (url.username || url.password) throw new Error(GEWEIGERD);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error(GEWEIGERD);
  }
  const addresses = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (addresses.length === 0) throw new Error("Deze website kon niet gevonden worden.");
  if (addresses.some((a) => isPrivateIp(a.address))) throw new Error(GEWEIGERD);
  return url;
}

/** Haalt een pagina op met een tijdslimiet, maximaal 5 doorverwijzingen en een maximale grootte. */
export async function safeFetchText(raw: string, accept = "text/html"): Promise<{ text: string; finalUrl: string }> {
  let current = raw;
  for (let hop = 0; hop < 5; hop++) {
    const url = await assertPublicUrl(current);
    const res = await veiligOphalen(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Accept: accept,
        "User-Agent": "Mozilla/5.0 (compatible; KookboekRecipeImporter/1.0)",
        "Accept-Language": "nl,en;q=0.8",
      },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, url).toString();
      continue;
    }
    if (!res.ok) throw new Error(`De website gaf een fout (${res.status}).`);
    const reader = res.body?.getReader();
    if (!reader) return { text: "", finalUrl: url.toString() };
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    return { text: Buffer.concat(chunks).toString("utf8"), finalUrl: url.toString() };
  }
  throw new Error("Te veel doorverwijzingen.");
}
