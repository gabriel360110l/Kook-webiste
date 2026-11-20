import type { ReactNode } from "react";

/**
 * Was een fade-in per blok. Bewust uitgezet: beweging op elke sectie voelt als een sjabloon.
 * Alleen de kop op de welkomstpagina beweegt nog; dit is nu een gewone wrapper.
 */
export function Reveal({ children, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
