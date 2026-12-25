import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "./AppHeader";
import { MobileTabBar } from "./AppNav";
import { SiteFooter } from "./SiteFooter";
import { ToastProvider } from "./Toast";

async function openShoppingCount() {
  const supabase = await createClient();
  const { count, error } = await supabase.from("shopping_items").select("id", { count: "exact", head: true }).eq("checked", false);
  return error ? 0 : (count ?? 0);
}

/** Kop, menu en voet als je bent ingelogd. */
export async function LedenSchil({ user, children }: { user: User; children: React.ReactNode }) {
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
