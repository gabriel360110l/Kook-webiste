"use client";

import { motion } from "motion/react";
import { useT } from "@/components/I18nProvider";
import type { Apparaat } from "@/lib/budget/types";

const NAAM: Record<Apparaat, string> = { kookplaat: "Kookplaat", oven: "Oven", blender: "Blender of staafmixer" };

/** Een getekende keuken: tik op een apparaat en het krijgt kleur. */
export function Keuken({ aan, onWissel }: { aan: Apparaat[]; onWissel: (a: Apparaat) => void }) {
  const t = useT();
  const kleur = (a: Apparaat, vol: string) => ({ fill: aan.includes(a) ? vol : "var(--on-panel)", fillOpacity: aan.includes(a) ? 1 : 0.28, transition: "fill .3s, fill-opacity .3s" });
  return (
    <div>
      <svg viewBox="0 0 360 250" className="w-full rounded-3xl bg-on-panel/10" aria-hidden="true">
        {/* raam en plank */}
        <rect x="20" y="22" width="78" height="82" rx="8" fill="var(--on-panel)" fillOpacity=".16" />
        <path d="M59 22v82M20 63h78" stroke="var(--panel)" strokeWidth="5" />
        <rect x="232" y="62" width="108" height="7" rx="3" fill="var(--tag)" />
        <rect x="246" y="38" width="18" height="24" rx="4" fill="var(--on-panel)" fillOpacity=".5" />
        <rect x="270" y="44" width="16" height="18" rx="4" fill="var(--on-panel)" fillOpacity=".35" />
        <path d="M312 62v-14m0 4c-12 0-14-10-14-16 10 0 14 6 14 16Zm0-2c10 0 13-9 13-14-9 0-13 5-13 14Z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="2" />
        {/* aanrecht */}
        <rect x="0" y="134" width="360" height="10" fill="var(--on-panel)" fillOpacity=".8" />
        <rect x="8" y="144" width="110" height="92" rx="4" fill="var(--on-panel)" fillOpacity=".14" />
        <rect x="242" y="144" width="110" height="92" rx="4" fill="var(--on-panel)" fillOpacity=".14" />
        <path d="M48 160h30M282 160h30" stroke="var(--tag)" strokeWidth="5" strokeLinecap="round" />
        {/* kookplaat met pan */}
        <g style={kleur("kookplaat", "var(--tag)")}>
          <rect x="128" y="126" width="104" height="9" rx="3" />
          <path d="M150 92h60v24a8 8 0 0 1-8 8h-44a8 8 0 0 1-8-8Z" />
          <rect x="136" y="96" width="16" height="7" rx="3.5" />
          <rect x="208" y="96" width="16" height="7" rx="3.5" />
          <rect x="146" y="84" width="68" height="7" rx="3.5" />
          <circle cx="180" cy="80" r="5" />
        </g>
        {aan.includes("kookplaat") && (
          <g className="motion-reduce:hidden" stroke="var(--on-panel)" strokeWidth="4" strokeLinecap="round" fill="none">
            {[164, 180, 196].map((x, i) => (
              <motion.path key={x} d={`M${x} 68c-6-7 6-11 0-19`} animate={{ opacity: [0, 0.7, 0], y: [6, -8] }} transition={{ duration: 2, repeat: 2, delay: i * 0.3 }} />
            ))}
          </g>
        )}
        {/* oven */}
        <g style={kleur("oven", "var(--on-panel)")}>
          <rect x="126" y="146" width="108" height="92" rx="6" />
        </g>
        <rect x="138" y="174" width="84" height="52" rx="5" fill={aan.includes("oven") ? "var(--tag)" : "var(--panel)"} fillOpacity={aan.includes("oven") ? 1 : 0.5} style={{ transition: "fill .3s" }} />
        <path d="M144 208h72" stroke="var(--panel)" strokeWidth="4" />
        {[146, 164, 182, 200].map((x) => <circle key={x} cx={x + 6} cy="160" r="4.5" fill="var(--panel)" />)}
        {/* blender */}
        <g style={kleur("blender", "var(--secondary)")}>
          <path d="M282 78h40l-6 38h-28Z" />
          <rect x="280" y="70" width="44" height="8" rx="4" />
          <path d="M284 118h36l5 16h-46Z" />
        </g>
      </svg>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {(Object.keys(NAAM) as Apparaat[]).map((a) => (
          <button key={a} type="button" aria-pressed={aan.includes(a)} onClick={() => onWissel(a)} className={`min-h-14 rounded-xl px-4 font-semibold transition ${aan.includes(a) ? "bg-receipt text-on-receipt" : "bg-on-panel/10 text-on-panel"}`}>
            {t(NAAM[a])}
          </button>
        ))}
      </div>
    </div>
  );
}
