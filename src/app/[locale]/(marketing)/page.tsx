import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildPageMetadata } from "@/lib/metadata";
import { HeroProductPreview } from "@/components/marketing/hero-product-preview";
import { MobileSchedulePreview } from "@/components/marketing/mobile-schedule-preview";
import { PricingGrid } from "@/components/marketing/pricing-grid";
import { Button } from "@/components/ui/button";
import { INDUSTRY_META, INDUSTRY_SLUGS } from "@/config/industries";
import {
  Building2,
  HeartPulse,
  Hotel,
  Shield,
  Users,
} from "lucide-react";

export async function generateMetadata() {
  const t = await getTranslations("metadata.home");
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/",
  });
}

const industryIcons = {
  healthcare: HeartPulse,
  hospitality: Hotel,
  "elderly-care": Users,
  security: Shield,
} as const;

export default async function HomePage() {
  const tHero = await getTranslations("hero");
  const tInd = await getTranslations("industryCards");
  const tFeat = await getTranslations("featuresSection");
  const tHow = await getTranslations("howItWorks");
  const tManual = await getTranslations("manualControl");
  const tEmp = await getTranslations("employeePreview");
  const tPricing = await getTranslations("pricing");
  const tFaq = await getTranslations("faqSection");
  const tCta = await getTranslations("ctaFinal");

  const features = [
    "multiTenant",
    "managerGate",
    "rules",
    "versioning",
    "i18n",
    "manual",
  ] as const;

  const steps = ["step1", "step2", "step3", "step4"] as const;
  const faqKeys = ["q1", "q2", "q3", "q4"] as const;

  return (
  <div className="flex flex-col">
    <section className="relative overflow-hidden border-b border-border bg-[color-mix(in_oklab,var(--brand-navy)_4%,var(--background))]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-[var(--space-section)] lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--brand-teal)]">
            {tHero("eyebrow")}
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            {tHero("title")}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            {tHero("subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              className="rounded-full bg-[var(--brand-navy)] hover:bg-[color-mix(in_oklab,var(--brand-navy)_90%,black)]"
              render={<Link href="/sign-up" />}
              nativeButton={false}
              size="lg"
            >
              {tHero("ctaPrimary")}
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              render={<Link href="/demo" />}
              nativeButton={false}
              size="lg"
            >
              {tHero("ctaSecondary")}
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{tHero("note")}</p>
        </div>
        <div className="relative pb-10 lg:pb-14">
          <HeroProductPreview />
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h2 className="text-center text-2xl font-bold">{tInd("title")}</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {INDUSTRY_SLUGS.map((slug) => {
          const meta = INDUSTRY_META[slug];
          const key = meta.messageKey as "healthcare" | "hospitality" | "elderlyCare" | "security";
          const Icon = industryIcons[slug] ?? Building2;
          return (
            <Link
              key={slug}
              href={meta.href}
              className="group rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
            >
              <Icon className="size-8 text-[var(--brand-blue)]" aria-hidden />
              <h3 className="mt-4 font-semibold">{tInd(`${key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {tInd(`${key}.body`)}
              </p>
            </Link>
          );
        })}
      </div>
    </section>

    <section
      id="features"
      className="border-y border-border bg-muted/40 py-[var(--space-section)]"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-2xl font-bold">{tFeat("title")}</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((key) => (
            <article key={key} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold">{tFeat(`${key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {tFeat(`${key}.body`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h2 className="text-2xl font-bold">{tHow("title")}</h2>
      <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step} className="relative rounded-xl border border-border p-5">
            <span className="text-xs font-bold text-[var(--brand-blue)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 font-semibold">{tHow(`${step}.title`)}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {tHow(`${step}.body`)}
            </p>
          </li>
        ))}
      </ol>
    </section>

    <section className="border-y border-border bg-card py-[var(--space-section)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-2">
        <div>
          <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
            {tManual("badge")}
          </span>
          <h2 className="mt-4 text-2xl font-bold">{tManual("title")}</h2>
          <p className="mt-3 text-muted-foreground">{tManual("body")}</p>
        </div>
        <div>
          <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium">
            {tEmp("badge")}
          </span>
          <h2 className="mt-4 text-2xl font-bold">{tEmp("title")}</h2>
          <p className="mt-3 text-muted-foreground">{tEmp("body")}</p>
          <div className="mt-6 max-w-xs">
            <MobileSchedulePreview />
          </div>
        </div>
      </div>
    </section>

    <section id="pricing" className="mx-auto max-w-6xl px-6 py-[var(--space-section)]">
      <h2 className="text-2xl font-bold">{tPricing("title")}</h2>
      <p className="mt-2 text-muted-foreground">{tPricing("subtitle")}</p>
      <div className="mt-8">
        <PricingGrid />
      </div>
    </section>

    <section className="border-t border-border bg-muted/30 py-[var(--space-section)]">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="text-center text-2xl font-bold">{tFaq("title")}</h2>
        <dl className="mt-8 space-y-6">
          {faqKeys.map((key) => (
            <div key={key}>
              <dt className="font-semibold">{tFaq(`items.${key}`)}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">
                {tFaq(`items.a${key.slice(1)}`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    <section className="bg-[var(--brand-navy)] py-[var(--space-section)] text-white">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl font-bold">{tCta("title")}</h2>
        <p className="mt-4 text-white/80">{tCta("subtitle")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            className="bg-white text-[var(--brand-navy)] hover:bg-white/90"
            render={<Link href="/sign-up" />}
            nativeButton={false}
          >
            {tCta("primary")}
          </Button>
          <Button
            variant="outline"
            className="border-white/40 text-white hover:bg-white/10"
            render={<Link href="/contact" />}
            nativeButton={false}
          >
            {tCta("secondary")}
          </Button>
        </div>
      </div>
    </section>
  </div>
  );
}