"use client";

import { useState } from "react";

const PALETTES = [
  { bg: "#fbe6d4", plate: "#fffaf3", rim: "#f3d9c4", food: "#e07a3f", leaf: "#4d9a6a" },
  { bg: "#e3f1e8", plate: "#fffdf8", rim: "#cfe5d7", food: "#d9a441", leaf: "#2f7d55" },
  { bg: "#f8e1dc", plate: "#fffaf6", rim: "#efd0c9", food: "#c8553d", leaf: "#5b8c4a" },
  { bg: "#f7ecd0", plate: "#fffdf6", rim: "#ecdcb3", food: "#b8742c", leaf: "#6a8f3a" },
];

/** Toont de foto, of een nette illustratie van een bord als er geen (werkende) foto is. */
export function RecipeImage({ src, title, className = "" }: { src: string; title: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const idx = [...title].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTES.length;
  const c = PALETTES[idx];

  if (src && !failed) {
    return (
      <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />
    );
  }
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: c.bg }} aria-hidden="true">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`dots-${idx}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={c.rim} />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#dots-${idx})`} />
        <ellipse cx="206" cy="166" rx="118" ry="112" fill="#000" opacity="0.06" />
        <circle cx="200" cy="155" r="112" fill={c.plate} />
        <circle cx="200" cy="155" r="84" fill="none" stroke={c.rim} strokeWidth="3" />
        <g opacity="0.95">
          <circle cx="178" cy="140" r="30" fill={c.food} opacity="0.85" />
          <circle cx="222" cy="168" r="26" fill={c.food} opacity="0.65" />
          <circle cx="214" cy="128" r="16" fill={c.food} />
          <path d="M160 178c10-16 30-14 36-2-12 8-26 8-36 2Z" fill={c.leaf} />
          <path d="M232 120c12-6 24 0 24 10-12 4-20 0-24-10Z" fill={c.leaf} />
        </g>
        {/* bestek */}
        <rect x="52" y="70" width="8" height="170" rx="4" fill={c.rim} />
        <rect x="340" y="70" width="8" height="170" rx="4" fill={c.rim} />
        <path d="M44 70v40a12 12 0 0 0 24 0V70" fill="none" stroke={c.rim} strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>
  );
}
