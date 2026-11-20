import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getT } from "@/lib/i18n-server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <Logo />
        <p className="mt-12 font-serif text-8xl font-semibold text-primary/20">404</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold">{t("Dit recept bestaat niet (meer)")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Misschien is het verwijderd, of klopt de link niet.")}</p>
        <Link href="/" className="mt-8 inline-block rounded-2xl bg-primary px-6 py-3 font-semibold text-on-primary transition hover:bg-primary-hover">{t("Naar de start")}</Link>
      </div>
    </main>
  );
}
