import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ShiftProLogo } from "@/components/marketing/shiftpro-logo";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <ShiftProLogo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            {t("tagline")}
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{t("product")}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/features" className="hover:text-foreground">
                {nav("features")}
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-foreground">
                {nav("pricing")}
              </Link>
            </li>
            <li>
              <Link href="/demo" className="hover:text-foreground">
                {nav("demo")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{t("legal")}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/privacy" className="hover:text-foreground">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-foreground">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-foreground">
                {nav("contact")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-6 py-6 text-center text-xs text-muted-foreground">
        {t("copyright", { year })}
      </div>
    </footer>
  );
}