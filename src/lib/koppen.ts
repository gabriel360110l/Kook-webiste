/**
 * Regels die de browser bij elke pagina meekrijgt. Komt er ooit een script van iemand anders op de site,
 * dan kan het niets naar een andere server sturen of ophalen. En niemand kan de site in een eigen pagina verstoppen.
 * Nieuwe dienst op de site (zoals een videospeler)? Zet het adres er dan hier bij, anders houdt de browser het tegen.
 */
export function beveiligingsKoppen(supabaseUrl: string | undefined, dev = false): { key: string; value: string }[] {
  let db = "https://*.supabase.co wss://*.supabase.co";
  try {
    const u = new URL(supabaseUrl ?? "");
    db = `${u.origin} ${u.origin.replace(/^http/, "ws")}`;
  } catch {
    /* geen adres ingevuld */
  }
  const csp = [
    "default-src 'self'",
    // Next.js zet kleine scripts in de pagina zelf; zonder 'unsafe-inline' start de site niet.
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    // Foto's van opgehaalde recepten staan op allerlei websites.
    "img-src 'self' data: blob: https: http:",
    "font-src 'self' data:",
    "media-src 'self' data: blob:",
    "worker-src 'self' blob:",
    `connect-src 'self' ${db}${dev ? " ws:" : ""}`,
    "frame-src https://www.tiktok.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  ];
}
