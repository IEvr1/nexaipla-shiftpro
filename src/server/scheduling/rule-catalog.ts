export type RuleCatalogCategory =
  | "working_hours"
  | "rest"
  | "staffing"
  | "structural";

export type RuleCatalogEntry = {
  ruleType: string;
  titleKey: string;
  category: RuleCatalogCategory;
  defaultClassification: "mandatory_hard" | "configurable_hard" | "soft";
  /** MVP forms implemented in UI */
  formImplemented: boolean;
};

export const RULE_CATALOG_MVP: RuleCatalogEntry[] = [
  {
    ruleType: "no_overlap_assignments",
    titleKey: "noOverlap",
    category: "structural",
    defaultClassification: "mandatory_hard",
    formImplemented: true,
  },
  {
    ruleType: "min_rest_between_shifts",
    titleKey: "minRestBetween",
    category: "rest",
    defaultClassification: "mandatory_hard",
    formImplemented: true,
  },
  {
    ruleType: "min_staff_per_shift",
    titleKey: "minStaffPerShift",
    category: "staffing",
    defaultClassification: "configurable_hard",
    formImplemented: true,
  },
];

export function getCatalogEntry(ruleType: string): RuleCatalogEntry | undefined {
  return RULE_CATALOG_MVP.find((e) => e.ruleType === ruleType);
}