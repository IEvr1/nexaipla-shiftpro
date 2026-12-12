import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";
import {
  INDUSTRY_META,
  INDUSTRY_SLUGS,
  type IndustrySlug,
} from "@/config/industries";

type IndustryPageProps = PageProps<"/[locale]/industries/[slug]">;

export function generateStaticParams() {
  return INDUSTRY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: IndustryPageProps) {
  const { slug } = await params;
  if (!INDUSTRY_SLUGS.includes(slug as IndustrySlug)) {
    return {};
  }
  const meta = INDUSTRY_META[slug as IndustrySlug];
  const t = await getTranslations("metadata.industry");
  return buildPageMetadata({
    title: t(`${meta.messageKey}.title`),
    description: t(`${meta.messageKey}.description`),
    path: `/industries/${slug}`,
  });
}

export default async function IndustryDetailPage({ params }: IndustryPageProps) {
  const { slug } = await params;

  if (!INDUSTRY_SLUGS.includes(slug as IndustrySlug)) {
    notFound();
  }

  const meta = INDUSTRY_META[slug as IndustrySlug];
  const t = await getTranslations("metadata.industry");
  const tCards = await getTranslations("industryCards");
  const cardKey =
    meta.messageKey === "elderlyCare" ? "elderlyCare" : meta.messageKey;

  return (
    <div className="mx-auto max-w-3xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{t(`${meta.messageKey}.title`)}</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        {t(`${meta.messageKey}.description`)}
      </p>
      <div className="mt-10 rounded-2xl border border-border bg-muted/30 p-6">
        <h2 className="font-semibold">{tCards(`${cardKey}.title`)}</h2>
        <p className="mt-2 text-muted-foreground">{tCards(`${cardKey}.body`)}</p>
        <p className="mt-4 text-sm text-muted-foreground">
          Scheduling rule templates and department defaults are configured in
          your organization workspace (demo/stub until Phase UI-3).
        </p>
      </div>
    </div>
  );
}