import { LedenSchil } from "@/components/LedenSchil";
import { OpenSchil } from "@/components/OpenSchil";
import { ToastProvider } from "@/components/Toast";
import { getUserOrNull } from "@/lib/recipes";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserOrNull();
  // Zonder account kom je hier alleen op de open pagina's (zie lib/toegang.ts); de middleware stuurt de rest naar inloggen.
  if (!user) return <ToastProvider><OpenSchil>{children}</OpenSchil></ToastProvider>;
  return <LedenSchil user={user}>{children}</LedenSchil>;
}
