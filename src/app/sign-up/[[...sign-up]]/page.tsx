import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/marketing/auth-shell";
import { ClerkSetupNotice } from "@/components/clerk-setup-notice";
import { isClerkConfigured } from "@/lib/clerk-env";

export default async function SignUpPage() {
  const t = await getTranslations("auth");

  if (!isClerkConfigured()) {
    return (
      <AuthShell title={t("signUpTitle")}>
        <ClerkSetupNotice title="Sign-up requires Clerk" />
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t("signUpTitle")}>
      <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
        <SignUp routing="path" path="/sign-up" />
      </Suspense>
    </AuthShell>
  );
}