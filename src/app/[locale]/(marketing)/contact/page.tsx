import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site";

export async function generateMetadata() {
  const t = await getTranslations("metadata.contact");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/contact",
  });
}

export default async function ContactPage() {
  const t = await getTranslations("contactPage");

  return (
    <div className="mx-auto max-w-2xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("body")}</p>
      <a
        href={`mailto:${siteConfig.contactEmail}`}
        className="mt-6 inline-block text-lg font-semibold text-[var(--brand-blue)] hover:underline"
      >
        {siteConfig.contactEmail}
      </a>
    </div>
  );
}