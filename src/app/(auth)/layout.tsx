import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SettingsMenu } from "@/components/SettingsMenu";
import { getT } from "@/lib/i18n-server";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <SettingsMenu />
        </div>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="flex justify-center gap-4 text-xs text-muted-foreground">
          <Link href="/privacy" className="hover:text-primary">{t("Privacy")}</Link>
          <Link href="/voorwaarden" className="hover:text-primary">{t("Voorwaarden")}</Link>
          <Link href="/cookies" className="hover:text-primary">{t("Cookies")}</Link>
        </p>
      </div>
      <aside className="relative hidden overflow-hidden bg-panel lg:block">
        <div className="relative flex h-full flex-col justify-end p-14 text-on-panel">
          <div className="relative mx-auto mb-auto mt-4 h-[580px] w-80" aria-hidden="true">
            {[
              { t: t("Oma's appeltaart"), m: t("1 u 40 min, bakken"), r: "-6deg", x: "-40px", y: "0px", img: "/images/appeltaart.jpg" },
              { t: "Shakshuka", m: t("30 min, koken"), r: "5deg", x: "50px", y: "190px", img: "/images/shakshuka.jpg" },
              { t: t("Romige tomatenpasta"), m: t("25 min, koken"), r: "-2deg", x: "-10px", y: "380px", img: "/images/pasta.jpg" },
            ].map((c) => (
              <div key={c.t} className="absolute left-0 top-0 w-64 rounded-2xl bg-card p-4 text-foreground shadow-2xl" style={{ transform: `translate(${c.x}, ${c.y}) rotate(${c.r})` }}>
                <img src={c.img} alt="" className="h-24 w-full rounded-xl object-cover" />
                <p className="mt-3 font-serif text-lg font-semibold">{c.t}</p>
                <p className="text-sm text-muted-foreground">{c.m}</p>
              </div>
            ))}
          </div>
          <p className="font-serif text-4xl leading-tight">{t("Al je recepten.")}<br />{t("Eén rustige plek.")}</p>
          <ul className="mt-6 space-y-2 text-on-panel/80">
            <li>{t("Geen reclame, geen pop-ups")}</li>
            <li>{t("Importeer van elke receptensite")}</li>
            <li>{t("Bewaar TikTok-recepten met de video")}</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
