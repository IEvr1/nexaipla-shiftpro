import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/metadata";
import { ScheduleGridPreview } from "@/components/marketing/schedule-grid-preview";
import { MobileSchedulePreview } from "@/components/marketing/mobile-schedule-preview";
import { DEMO_PREVIEW_DISCLAIMER } from "@/lib/demo-preview-data";
import { Button } from "@/components/ui/button";

export async function generateMetadata() {
  const t = await getTranslations("metadata.demo");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/demo",
  });
}

export default async function DemoPage() {
  const t = await getTranslations("demoPage");

  return (
    <div className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        {t("body")} {DEMO_PREVIEW_DISCLAIMER}.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px] lg:items-start">
        <ScheduleGridPreview showDisclaimer />
        <div className="mx-auto w-full max-w-[280px] lg:mx-0">
          <MobileSchedulePreview showDisclaimer />
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button
          className="rounded-full bg-[var(--brand-navy)] hover:bg-[color-mix(in_oklab,var(--brand-navy)_90%,black)]"
          render={<Link href="/sign-up" />}
          nativeButton={false}
        >
          Start Free Trial
        </Button>
        <Button
          variant="outline"
          className="rounded-full"
          render={<Link href="/org/demo-hospital" />}
          nativeButton={false}
        >
          {t("cta")}
        </Button>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{t("note")}</p>
    </div>
  );
}