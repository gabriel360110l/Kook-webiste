import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getMyProfile } from "@/lib/openbaar-data";
import { getUserOrNull } from "@/lib/recipes";
import { getT, titleFor } from "@/lib/i18n-server";
import { AccountClient } from "./AccountClient";

export const generateMetadata = titleFor("Account en privacy");

export default async function AccountPage() {
  const [user, t, profile] = await Promise.all([getUserOrNull(), getT(), getMyProfile()]);
  if (!user) redirect("/inloggen");
  const name = String(user.user_metadata?.display_name ?? "");
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader name={name} email={user.email ?? ""} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-24 pt-10">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">{t("Account en privacy")}</h1>
        <AccountClient name={name} email={user.email ?? ""} profile={profile} />
      </main>
      <SiteFooter />
    </div>
  );
}
