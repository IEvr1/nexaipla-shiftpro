export type PricingPlanId = "starter" | "pro" | "business" | "enterprise";

export type PricingPlan = {
  id: PricingPlanId;
  /** Key under `pricing` namespace, e.g. `plans.starter.name` */
  nameKey: string;
  priceEur: number | null;
  employeeLimit: number | null;
  featured?: boolean;
  ctaKey: string;
};

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    nameKey: "plans.starter.name",
    priceEur: 29,
    employeeLimit: 15,
    ctaKey: "cta.trial",
  },
  {
    id: "pro",
    nameKey: "plans.pro.name",
    priceEur: 59,
    employeeLimit: 50,
    featured: true,
    ctaKey: "cta.trial",
  },
  {
    id: "business",
    nameKey: "plans.business.name",
    priceEur: 119,
    employeeLimit: 150,
    ctaKey: "cta.trial",
  },
  {
    id: "enterprise",
    nameKey: "plans.enterprise.name",
    priceEur: null,
    employeeLimit: null,
    ctaKey: "cta.contact",
  },
];