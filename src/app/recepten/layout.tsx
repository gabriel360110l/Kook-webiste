import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getUserOrNull } from "@/lib/recipes";

export default async function RecipesLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserOrNull();
  if (!user) redirect("/inloggen");
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader name={String(user.user_metadata?.display_name ?? "")} email={user.email ?? ""} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
