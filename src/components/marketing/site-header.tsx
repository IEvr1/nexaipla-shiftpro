"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ShiftProLogo } from "@/components/marketing/shiftpro-logo";
import { LanguageSelector } from "@/components/marketing/language-selector";
import { MarketingHeaderAuthClient } from "@/components/marketing/marketing-header-auth-client";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/features" as const, key: "features" as const },
  { href: "/industries" as const, key: "industries" as const },
  { href: "/pricing" as const, key: "pricing" as const },
  { href: "/demo" as const, key: "demo" as const },
  { href: "/faq" as const, key: "faq" as const },
  { href: "/contact" as const, key: "contact" as const },
];

export function SiteHeader() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <ShiftProLogo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSelector />
          <MarketingHeaderAuthClient />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="md:hidden"
          aria-expanded={open}
          aria-label={t("menu")}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </Button>
      </div>
      {open ? (
        <div className="border-t border-border px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-foreground"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            <LanguageSelector className="w-fit" />
            <MarketingHeaderAuthClient />
          </div>
        </div>
      ) : null}
    </header>
  );
}