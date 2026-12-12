"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import type { AppNavItem } from "@/server/auth/app-nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type OrgSidebarProps = {
  slug: string;
  navItems: AppNavItem[];
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export function OrgSidebar({
  slug,
  navItems,
  mobileOpen,
  onMobileClose,
}: OrgSidebarProps) {
  const pathname = usePathname();

  const content = (
    <nav className="flex flex-col gap-1 p-4" aria-label="Workspace">
      {navItems.map((item) => {
        const href = item.href(slug);
        const active =
          pathname === href || pathname?.startsWith(`${href}/`);
        return (
          <Link
            key={item.key}
            href={href}
            onClick={onMobileClose}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50",
            )}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href={`/org/${slug}/me`}
        onClick={onMobileClose}
        className={cn(
          "mt-4 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-400",
          pathname === `/org/${slug}/me` && "border-emerald-400 text-emerald-800",
        )}
      >
        My shifts (mobile)
      </Link>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:block">
        {content}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close navigation"
            onClick={onMobileClose}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <span className="text-sm font-semibold">Menu</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={onMobileClose}
                aria-label="Close menu"
              >
                <X className="size-4" />
              </Button>
            </div>
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}