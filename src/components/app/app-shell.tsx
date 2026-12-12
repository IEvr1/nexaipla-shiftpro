"use client";

import { useState, type ReactNode } from "react";
import { OrgSidebar } from "./org-sidebar";
import { OrgTopBar } from "./org-top-bar";
import type { AppNavItem } from "@/server/auth/app-nav";

type AppShellProps = {
  slug: string;
  orgName: string;
  navItems: AppNavItem[];
  children: ReactNode;
};

export function AppShell({ slug, orgName, navItems, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-full flex-1 bg-zinc-50 dark:bg-zinc-950">
      <OrgSidebar
        slug={slug}
        navItems={navItems}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <OrgTopBar
          orgName={orgName}
          departmentLabel="All departments"
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}