"use client";

import { useEffect, useRef, useState } from "react";
import { CakeSlice, CookingPot } from "lucide-react";

// Rustige, warme vlakken. Per recept altijd dezelfde kleur, zodat je hem herkent.
const TONES = [
  { bg: "#f6e3d3", fg: "#b4532a" },
  { bg: "#e4ede3", fg: "#3f7a55" },
  { bg: "#f3e6cf", fg: "#9a6a1f" },
  { bg: "#eee2dc", fg: "#9a4632" },
  { bg: "#e6e6dc", fg: "#5d6b3a" },
];

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return Math.abs(h);
}

/** Toont de foto, of een rustig kleurvlak met een icoon als er geen werkende foto is. */
export function RecipeImage({ src, title, category = "koken", className = "" }: { src: string; title: string; category?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // Mislukte de foto al vóór React klaar was met laden? Dan missen we onError; kijk het hier na.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (src && !failed) {
    return <img ref={ref} src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />;
  }
  const t = TONES[hash(title || "?") % TONES.length];
  const Icon = category === "bakken" ? CakeSlice : CookingPot;
  return (
    <div className={`grid h-full w-full place-items-center ${className}`} style={{ background: t.bg, color: t.fg }} aria-hidden="true">
      <Icon className="h-[32%] max-h-16 w-auto opacity-70" strokeWidth={1.5} />
    </div>
  );
}
