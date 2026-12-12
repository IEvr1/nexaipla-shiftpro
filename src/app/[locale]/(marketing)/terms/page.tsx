import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const t = await getTranslations("metadata.terms");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/terms",
  });
}

export default async function TermsPage() {
  const t = await getTranslations("legal");

  return (
    <div className="mx-auto max-w-3xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mt-6 leading-relaxed text-muted-foreground">
        {t("termsPlaceholder")}
      </p>
    </div>
  );
}