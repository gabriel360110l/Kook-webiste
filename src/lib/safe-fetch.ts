import { lookup } from "node:dns/promises";
import net from "node:net";

const MAX_BYTES = 3_000_000;

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateIp(v.slice(7));
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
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
  if (url.username || url.password) throw new Error("Deze link wordt niet ondersteund.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("Deze link wordt niet ondersteund.");
  }
  const addresses = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (addresses.length === 0) throw new Error("Deze website kon niet gevonden worden.");
  if (addresses.some((a) => isPrivateIp(a.address))) throw new Error("Deze link wordt niet ondersteund.");
  return url;
}

/** Haalt een pagina op met een tijdslimiet, maximaal 5 doorverwijzingen en een maximale grootte. */
export async function safeFetchText(raw: string, accept = "text/html"): Promise<{ text: string; finalUrl: string }> {
  let current = raw;
  for (let hop = 0; hop < 5; hop++) {
    const url = await assertPublicUrl(current);
    const res = await fetch(url, {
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
