import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const t = await getTranslations("metadata.faq");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/faq",
  });
}

export default async function FaqPage() {
  const t = await getTranslations("faqSection");
  const keys = ["q1", "q2", "q3", "q4"] as const;

  return (
    <div className="mx-auto max-w-3xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <dl className="mt-10 space-y-8">
        {keys.map((key) => (
          <div key={key}>
            <dt className="text-lg font-semibold">{t(`items.${key}`)}</dt>
            <dd className="mt-2 text-muted-foreground">
              {t(`items.a${key.slice(1)}`)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}