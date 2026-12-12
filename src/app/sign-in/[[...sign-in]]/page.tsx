import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/marketing/auth-shell";
import { ClerkSetupNotice } from "@/components/clerk-setup-notice";
import { isClerkConfigured } from "@/lib/clerk-env";

export default async function SignInPage() {
  const t = await getTranslations("auth");

  if (!isClerkConfigured()) {
    return (
      <AuthShell title={t("signInTitle")}>
        <ClerkSetupNotice title="Sign-in requires Clerk" />
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t("signInTitle")}>
      <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
        <SignIn routing="path" path="/sign-in" />
      </Suspense>
    </AuthShell>
  );
}