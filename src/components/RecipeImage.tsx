"use client";

import { useState } from "react";

const PALETTES = [
  { bg: "#fbe6d4", plate: "#fffaf3", rim: "#f0d2bb", a: "#e07a3f", b: "#f2b47e", leaf: "#4d9a6a" },
  { bg: "#e3f1e8", plate: "#fffdf8", rim: "#c9e2d2", a: "#d98c3a", b: "#e9c46a", leaf: "#2f7d55" },
  { bg: "#f8e1dc", plate: "#fffaf6", rim: "#ecc9c1", a: "#c8553d", b: "#e79a7f", leaf: "#5b8c4a" },
  { bg: "#f7ecd0", plate: "#fffdf6", rim: "#e9d7a8", a: "#b8742c", b: "#dcae6a", leaf: "#6a8f3a" },
  { bg: "#efe2d3", plate: "#fffdfb", rim: "#dfc9b2", a: "#c0563f", b: "#e8a36c", leaf: "#4b8b63" },
  { bg: "#e9ead9", plate: "#fffdf9", rim: "#d3d5ba", a: "#d0703a", b: "#f0bb73", leaf: "#3d8a5f" },
];

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return Math.abs(h);
}

/** Toont de foto, of een nette illustratie (kom of taart) als er geen werkende foto is. */
export function RecipeImage({ src, title, category = "koken", className = "" }: { src: string; title: string; category?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const h = hash(title || "?");
  const idx = h % PALETTES.length;
  const c = PALETTES[idx];
  const flip = (h >> 3) % 2 === 0;

  if (src && !failed) {
    return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />;
  }
  const id = `p${h}`;
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: c.bg }} aria-hidden="true">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={c.rim} />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#${id})`} />
        <g transform={flip ? "translate(400 0) scale(-1 1)" : undefined}>
          {category === "bakken" ? (
            <g>
              <ellipse cx="205" cy="232" rx="130" ry="26" fill="#000" opacity="0.06" />
              <ellipse cx="200" cy="222" rx="128" ry="26" fill={c.plate} stroke={c.rim} strokeWidth="3" />
              {/* taart */}
              <path d="M110 150h180v62c0 10-40 18-90 18s-90-8-90-18Z" fill={c.b} />
              <ellipse cx="200" cy="150" rx="90" ry="20" fill={c.plate} />
              <path d="M110 150c10 14 20-2 30 10s20-6 30 6 20-8 30 4 20-6 30 4 20-8 30 2 10-6 10-26" fill={c.plate} />
              <rect x="110" y="182" width="180" height="8" fill={c.a} opacity="0.55" />
              <circle cx="170" cy="140" r="9" fill={c.a} />
              <circle cx="205" cy="134" r="9" fill={c.a} />
              <circle cx="238" cy="142" r="9" fill={c.a} />
              <path d="M205 126c4-10 12-12 16-8-6 2-10 5-16 8Z" fill={c.leaf} />
            </g>
          ) : (
            <g>
              <ellipse cx="208" cy="166" rx="118" ry="112" fill="#000" opacity="0.06" />
              <circle cx="200" cy="155" r="112" fill={c.plate} />
              <circle cx="200" cy="155" r="84" fill="none" stroke={c.rim} strokeWidth="3" />
              <circle cx="182" cy="142" r="30" fill={c.a} opacity="0.85" />
              <circle cx="224" cy="168" r="26" fill={c.b} />
              <circle cx="216" cy="128" r="15" fill={c.a} />
              <path d="M160 178c10-16 30-14 36-2-12 8-26 8-36 2Z" fill={c.leaf} />
              <path d="M232 120c12-6 24 0 24 10-12 4-20 0-24-10Z" fill={c.leaf} />
              <rect x="52" y="70" width="8" height="170" rx="4" fill={c.rim} />
              <path d="M44 70v40a12 12 0 0 0 24 0V70" fill="none" stroke={c.rim} strokeWidth="6" strokeLinecap="round" />
              <rect x="340" y="70" width="8" height="170" rx="4" fill={c.rim} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
