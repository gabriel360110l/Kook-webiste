import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { MobileTabBar } from "@/components/AppNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ToastProvider } from "@/components/Toast";
import { getUserOrNull } from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

async function openShoppingCount() {
  const supabase = await createClient();
  const { count, error } = await supabase.from("shopping_items").select("id", { count: "exact", head: true }).eq("checked", false);
  return error ? 0 : (count ?? 0);
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserOrNull();
  if (!user) redirect("/inloggen");
  const shoppingCount = await openShoppingCount().catch(() => 0);
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <AppHeader name={String(user.user_metadata?.display_name ?? "")} email={user.email ?? ""} shoppingCount={shoppingCount} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </div>
      <MobileTabBar shoppingCount={shoppingCount} />
    </ToastProvider>
  );
}
