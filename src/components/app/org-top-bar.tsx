"use client";

import { UserButton } from "@clerk/nextjs";
import { Bell, Menu } from "lucide-react";
import { LanguageSelector } from "@/components/marketing/language-selector";
import { Button } from "@/components/ui/button";
import { hasClerkPublishableKey } from "@/lib/clerk-env";

type OrgTopBarProps = {
  orgName: string;
  departmentLabel: string;
  onMenuClick: () => void;
};

export function OrgTopBar({
  orgName,
  departmentLabel,
  onMenuClick,
}: OrgTopBarProps) {
  const clerkReady = hasClerkPublishableKey();

  return (
    <header className="flex items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
        >
          <Menu className="size-4" />
        </Button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {orgName}
          </p>
          <p className="truncate text-xs text-zinc-500">{departmentLabel}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden text-xs text-zinc-400 sm:inline">
          Notifications (placeholder)
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Notifications (coming soon)"
          disabled
        >
          <Bell className="size-4 opacity-50" />
        </Button>
        <LanguageSelector className="hidden sm:inline-flex" />
        {clerkReady ? (
          <UserButton />
        ) : (
          <span className="text-xs text-amber-700">Clerk off</span>
        )}
      </div>
    </header>
  );
}