import { MobileTabBar } from "./AppNav";
import { PublicHeader } from "./PublicHeader";
import { SiteFooter } from "./SiteFooter";

/** Kop, menu en voet voor de pagina's die iedereen mag zien. Op de telefoon staat het menu onderin, net als met account. */
export function OpenSchil({ children, loggedIn = false }: { children: React.ReactNode; loggedIn?: boolean }) {
  return (
    <>
      <div className="flex min-h-screen flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <PublicHeader loggedIn={loggedIn} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </div>
      <MobileTabBar gast={!loggedIn} />
    </>
  );
}
