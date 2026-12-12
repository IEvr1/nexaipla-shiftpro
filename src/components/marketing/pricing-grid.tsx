import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PRICING_PLANS } from "@/config/pricing";
import { formatCurrency } from "@/lib/formatters";
import type { AppLocale } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function PricingGrid({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations("pricing");
  const locale = (await getLocale()) as AppLocale;

  return (
    <div
      className={cn(
        "grid gap-4",
        compact ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-4",
      )}
    >
      {PRICING_PLANS.map((plan) => {
        const name = t(plan.nameKey);
        const price =
          plan.priceEur != null
            ? formatCurrency(plan.priceEur, locale)
            : t("custom");
        const href =
          plan.id === "enterprise" ? "/contact" : "/sign-up";

        return (
          <article
            key={plan.id}
            className={cn(
              "flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm",
              plan.featured && "ring-2 ring-[var(--brand-blue)]",
            )}
          >
            <h3 className="text-lg font-semibold">{name}</h3>
            <p className="mt-3 text-3xl font-bold tracking-tight">{price}</p>
            <p className="text-sm text-muted-foreground">
              {t("perMonth")}
              {plan.employeeLimit != null
                ? ` · ${t("employees", { count: plan.employeeLimit })}`
                : ` · ${t("unlimited")}`}
            </p>
            <Button
              className="mt-6 w-full"
              variant={plan.featured ? "default" : "outline"}
              render={<Link href={href} />}
              nativeButton={false}
            >
              {t(plan.ctaKey)}
            </Button>
          </article>
        );
      })}
    </div>
  );
}