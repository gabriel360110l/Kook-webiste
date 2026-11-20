import { useMemo } from "react";
import { highlightStep } from "@/lib/highlight";

/** Bereidingsstap met ingrediënten en temperaturen dikgedrukt. */
export function StepText({ text, names, className }: { text: string; names: string[]; className?: string }) {
  const pieces = useMemo(() => highlightStep(text, names), [text, names]);
  return (
    <p className={className}>
      {pieces.map((p, i) => (p.bold ? <strong key={i} className="font-bold">{p.text}</strong> : p.text))}
    </p>
  );
}
