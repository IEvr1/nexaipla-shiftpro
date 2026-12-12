import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildPageMetadata } from "@/lib/metadata";
import { INDUSTRY_META, INDUSTRY_SLUGS } from "@/config/industries";

export async function generateMetadata() {
  const t = await getTranslations("metadata.industries");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/industries",
  });
}

export default async function IndustriesPage() {
  const t = await getTranslations("industriesPage");
  const tCards = await getTranslations("industryCards");
  const tMeta = await getTranslations("metadata.industry");
  const tPage = await getTranslations("metadata.industries");

  return (
    <div className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{tPage("title")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t("intro")}</p>
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {INDUSTRY_SLUGS.map((slug) => {
          const meta = INDUSTRY_META[slug];
          const cardKey =
            meta.messageKey === "elderlyCare"
              ? "elderlyCare"
              : meta.messageKey;
          return (
            <Link
              key={slug}
              href={meta.href}
              className="rounded-2xl border border-border p-6 transition-shadow hover:shadow-md"
            >
              <h2 className="text-xl font-semibold">
                {tCards(`${cardKey}.title`)}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {tCards(`${cardKey}.body`)}
              </p>
              <p className="mt-4 text-sm font-medium text-[var(--brand-blue)]">
                {tMeta(`${meta.messageKey}.title`)} →
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}