import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  children: ReactNode;
};

export function AuthShell({ title, children }: AuthShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[color-mix(in_oklab,var(--brand-navy)_6%,var(--background))]">
      <a
        href="#auth-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:ring-ring"
      >
        Skip to sign in form
      </a>
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <Image
            src="/brand/logo-icon.svg"
            alt="ShiftPro"
            width={32}
            height={32}
          />
          <span className="text-sm font-semibold text-[var(--brand-navy)] dark:text-foreground">
            ShiftPro
          </span>
        </Link>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Home
        </Link>
      </header>
      <main
        id="auth-main"
        className="flex flex-1 flex-col items-center justify-center px-6 py-12"
      >
        <h1 className="mb-6 text-center text-xl font-semibold tracking-tight">
          {title}
        </h1>
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-2 shadow-lg">
          {children}
        </div>
      </main>
    </div>
  );
}