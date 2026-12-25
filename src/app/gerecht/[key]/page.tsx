import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OpenSchil } from "@/components/OpenSchil";
import { isDishKey } from "@/lib/gerecht";
import { getT } from "@/lib/i18n-server";
import { getMyProfile } from "@/lib/openbaar-data";
import { getUserOrNull } from "@/lib/recipes";
import { getDishGroups } from "@/lib/zoeken-data";
import { VariantsClient } from "./VariantsClient";

async function getGroup(key: string) {
  if (!isDishKey(key)) return null;
  return (await getDishGroups()).find((g) => g.key === key) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const [g, t] = await Promise.all([getGroup(key), getT()]);
  if (!g) return { title: `${t("Gerecht niet gevonden")} — Bietje`, robots: { index: false } };
  return {
    title: `${g.name} — ${t("{n} varianten", { n: g.items.length })} — Bietje`,
    description: t("Alle varianten van {name} op Bietje, om te vergelijken.", { name: g.name }),
    alternates: { canonical: `/gerecht/${key}` },
  };
}

export default async function GerechtPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const [group, user, profile, t] = await Promise.all([getGroup(key), getUserOrNull(), getMyProfile(), getT()]);
  if (!group) notFound();
  const n = group.items.length;
  return (
    <OpenSchil loggedIn={!!user}>
      <main data-inloggen="" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-32 pt-8">
        <Link href="/zoeken" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> {t("Zoeken")}
        </Link>
        <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{group.name}</h1>
        <p className="mt-2 text-xl font-semibold text-primary">{n === 1 ? t("1 variant") : t("{n} varianten", { n })}</p>
        <p className="mt-2 max-w-xl text-muted-foreground">
          {n > 1 ? t("Vink er 2 of 3 aan om ze naast elkaar te vergelijken.") : t("Er is nog maar één versie. Schrijf je eigen versie en maak hem openbaar.")}
        </p>
        <VariantsClient items={group.items} isAdmin={!!profile?.is_admin} />
      </main>
    </OpenSchil>
  );
}
