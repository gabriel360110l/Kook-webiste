import { Star } from "lucide-react";
import { starFills } from "@/lib/reviews";

/** Vijf sterren, ook halve. Alleen voor het oog: zet de score er altijd als tekst bij. */
export function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
      {starFills(value).map((fill, i) => (
        <span key={i} className="relative inline-block">
          <Star className={`${className} text-border`} fill="currentColor" strokeWidth={0} />
          {fill > 0 && (
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${className} text-on-bake`} fill="currentColor" strokeWidth={0} />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
