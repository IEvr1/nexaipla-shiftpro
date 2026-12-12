"use client";

import { useAuth, UserButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { hasClerkPublishableKey } from "@/lib/clerk-env";

export function MarketingHeaderAuthClient() {
  const t = useTranslations("nav");
  const clerkEnabled = hasClerkPublishableKey();
  const { isLoaded, isSignedIn } = useAuth();

  if (!clerkEnabled) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/sign-in"
          className="text-sm font-medium text-foreground hover:underline"
        >
          {t("signIn")}
        </Link>
        <Button render={<Link href="/sign-up" />} nativeButton={false} size="sm">
          {t("startTrial")}
        </Button>
      </div>
    );
  }

  if (!isLoaded) {
    return <span className="text-sm text-muted-foreground">…</span>;
  }

  if (isSignedIn) {
    return <UserButton />;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/sign-in"
        className="text-sm font-medium text-foreground hover:underline"
      >
        {t("signIn")}
      </Link>
      <Button render={<Link href="/sign-up" />} nativeButton={false} size="sm">
        {t("startTrial")}
      </Button>
    </div>
  );
}