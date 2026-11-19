import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getUserOrNull } from "@/lib/recipes";
import { AccountClient } from "./AccountClient";

export const metadata = { title: "Account en privacy — Kookboek" };

export default async function AccountPage() {
  const user = await getUserOrNull();
  if (!user) redirect("/inloggen");
  const name = String(user.user_metadata?.display_name ?? "");
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader name={name} email={user.email ?? ""} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-24 pt-10">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Account en privacy</h1>
        <AccountClient name={name} email={user.email ?? ""} />
      </main>
      <SiteFooter />
    </div>
  );
}
