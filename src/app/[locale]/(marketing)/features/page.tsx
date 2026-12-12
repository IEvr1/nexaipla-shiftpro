import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const t = await getTranslations("metadata.features");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/features",
  });
}

export default async function FeaturesPage() {
  const t = await getTranslations("featuresPage");
  const tFeat = await getTranslations("featuresSection");
  const keys = [
    "multiTenant",
    "managerGate",
    "rules",
    "versioning",
    "i18n",
    "manual",
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{tFeat("title")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t("intro")}</p>
      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {keys.map((key) => (
          <article key={key} className="rounded-2xl border border-border p-6">
            <h2 className="text-xl font-semibold">{tFeat(`${key}.title`)}</h2>
            <p className="mt-3 text-muted-foreground">{tFeat(`${key}.body`)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}