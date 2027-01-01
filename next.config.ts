import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "https://*.supabase.co";
const dev = process.env.NODE_ENV !== "production";

// Wat de browser op onze pagina's mag laden. Haal je iets van een nieuwe website (video, script, lettertype),
// zet die dan hier erbij, anders houdt de browser het tegen.
const csp = [
  "default-src 'self'",
  // Next.js zet kleine scripts in de pagina zelf; daarom 'unsafe-inline'. Scripts van andere websites mogen niet.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Foto's bij een recept kunnen van elke website komen.
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} ${supabase.replace(/^http/, "ws")}${dev ? " ws:" : ""}`,
  "frame-src https://www.tiktok.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          // Niemand mag onze site in zijn eigen pagina verstoppen en jou daar laten klikken.
          { key: "X-Frame-Options", value: "DENY" },
          // Een bestand is wat het zegt te zijn: een "foto" wordt nooit als pagina geopend.
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
