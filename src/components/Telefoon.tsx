/** Een echt scherm uit de app, in een telefoon. De schermen staan in public/app. */
export function Telefoon({ scherm, alt, eerst = false, className = "" }: { scherm: "budget" | "week" | "lijst" | "stap" | "koelkast"; alt: string; eerst?: boolean; className?: string }) {
  return (
    <span className={`block overflow-hidden rounded-[2.2rem] border-[7px] border-on-tag bg-on-tag shadow-xl ${className}`}>
      <img src={`/app/${scherm}.webp`} alt={alt} width={585} height={1200} loading={eerst ? "eager" : "lazy"} className="block h-auto w-full rounded-[1.7rem]" />
    </span>
  );
}
