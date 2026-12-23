import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: `${t("Account maken")} — Kookboek`, alternates: { canonical: "/registreren" } };
}

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthForm mode="register" />
    </Suspense>
  );
}
