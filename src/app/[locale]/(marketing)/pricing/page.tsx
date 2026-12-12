import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";
import { PricingGrid } from "@/components/marketing/pricing-grid";

export async function generateMetadata() {
  const t = await getTranslations("metadata.pricing");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/pricing",
  });
}

export default async function PricingPage() {
  const t = await getTranslations("pricing");

  return (
    <div className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("subtitle")}</p>
      <div className="mt-10">
        <PricingGrid />
      </div>
    </div>
  );
}