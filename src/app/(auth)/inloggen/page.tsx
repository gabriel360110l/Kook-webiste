import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: `${t("Inloggen")} — Kookboek`, alternates: { canonical: "/inloggen" } };
}

export default function LoginPage() {
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
}
