"use client";

import { useMemo, useState } from "react";
import { createSchedulingRuleAction } from "@/server/actions/scheduling-rules";
import { RULE_CATALOG_MVP } from "@/server/scheduling/rule-catalog";
import type { getSchedulingMessages } from "@/i18n/org-messages";

type RuleRow = {
  id: string;
  ruleType: string;
  scopeType: string;
  classification: string;
  priority: number;
  isActive: boolean;
};

type Department = { id: string; name: string };

type Props = {
  slug: string;
  demo: boolean;
  rules: RuleRow[];
  departments: Department[];
  isOrgAdmin: boolean;
  managedDepartmentIds: string[];
  messages: ReturnType<typeof getSchedulingMessages>;
};

export function RulesBuilderPanel({
  slug,
  demo,
  rules,
  departments,
  isOrgAdmin,
  managedDepartmentIds,
  messages: m,
}: Props) {
  const [mode, setMode] = useState<"basic" | "advanced">("basic");
  const [ruleType, setRuleType] = useState(RULE_CATALOG_MVP[0].ruleType);
  const catalogEntry = RULE_CATALOG_MVP.find((e) => e.ruleType === ruleType);

  const scopeOptions = useMemo(() => {
    if (isOrgAdmin) {
      return [
        { value: "organization", scopeType: "organization" as const, scopeId: "" },
        ...departments.map((d) => ({
          value: `department:${d.id}`,
          scopeType: "department" as const,
          scopeId: d.id,
          label: `${d.name}`,
        })),
      ];
    }
    return departments
      .filter((d) => managedDepartmentIds.includes(d.id))
      .map((d) => ({
        value: `department:${d.id}`,
        scopeType: "department" as const,
        scopeId: d.id,
        label: d.name,
      }));
  }, [departments, isOrgAdmin, managedDepartmentIds]);

  const [scopeValue, setScopeValue] = useState(scopeOptions[0]?.value ?? "organization");
  const selectedScope =
    scopeOptions.find((o) => o.value === scopeValue) ?? scopeOptions[0];

  return (
    <div className="space-y-8">
      {demo ? (
        <p className="text-sm text-amber-800" role="status">
          {m.demoNoDb}
        </p>
      ) : null}

      <div className="flex gap-2" role="group" aria-label={m.rules.modeLabel}>
        <button
          type="button"
          onClick={() => setMode("basic")}
          className={`rounded-md border px-3 py-1.5 text-sm ${mode === "basic" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : ""}`}
        >
          {m.rules.basic}
        </button>
        <button
          type="button"
          onClick={() => setMode("advanced")}
          className={`rounded-md border px-3 py-1.5 text-sm ${mode === "advanced" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : ""}`}
        >
          {m.rules.advanced}
        </button>
      </div>

      <form
        action={createSchedulingRuleAction}
        className="space-y-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800"
      >
        <input type="hidden" name="slug" value={slug} />
        <h3 className="text-lg font-medium">{m.rules.addTitle}</h3>

        <div>
          <label className="block text-sm font-medium" htmlFor="rule-type">
            {m.rules.category}
          </label>
          <select
            id="rule-type"
            name="ruleType"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            value={ruleType}
            onChange={(e) => setRuleType(e.target.value)}
          >
            {RULE_CATALOG_MVP.map((entry) => (
              <option key={entry.ruleType} value={entry.ruleType}>
                {m.rules.catalog[entry.titleKey as keyof typeof m.rules.catalog]} (
                {m.rules.categories[entry.category]})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium" htmlFor="rule-scope">
            {m.rules.scope}
          </label>
          <select
            id="rule-scope"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            value={scopeValue}
            onChange={(e) => setScopeValue(e.target.value)}
          >
            {scopeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.scopeType === "organization"
                  ? m.rules.scopeOrganization
                  : `${m.rules.scopeDepartment}: ${"label" in opt ? opt.label : ""}`}
              </option>
            ))}
          </select>
          <input type="hidden" name="scopeType" value={selectedScope?.scopeType ?? "organization"} />
          {selectedScope?.scopeId ? (
            <input type="hidden" name="scopeIds" value={selectedScope.scopeId} />
          ) : null}
        </div>

        <div className="space-y-3 rounded-lg bg-zinc-50 p-4 text-sm dark:bg-zinc-900/50">
          <p className="font-medium">{m.rules.parameters}</p>
          {ruleType === "no_overlap_assignments" ? (
            <label className="flex items-center gap-2">
              <input type="checkbox" name="allowTouching" value="true" />
              <span>{m.rules.allowTouching}</span>
            </label>
          ) : null}
          {ruleType === "min_rest_between_shifts" ? (
            <label className="block" htmlFor="min-rest-minutes">
              {m.rules.minRestMinutes}
              <input
                id="min-rest-minutes"
                name="minRestMinutes"
                type="number"
                min={0}
                defaultValue={660}
                className="mt-1 w-full rounded-md border px-3 py-2 dark:bg-zinc-950"
              />
            </label>
          ) : null}
          {ruleType === "min_staff_per_shift" ? (
            <label className="block" htmlFor="min-staff-count">
              {m.staffing.minStaff}
              <input
                id="min-staff-count"
                name="minStaffCount"
                type="number"
                min={1}
                defaultValue={2}
                className="mt-1 w-full rounded-md border px-3 py-2 dark:bg-zinc-950"
              />
            </label>
          ) : null}
        </div>

        <input
          type="hidden"
          name="classification"
          value={catalogEntry?.defaultClassification ?? "mandatory_hard"}
        />
        <input type="hidden" name="priority" value="100" />

        {mode === "advanced" ? (
          <p className="text-sm text-zinc-500">{m.rules.advancedStub}</p>
        ) : null}
        <p className="text-xs text-zinc-500">{m.phase4Note}</p>

        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          {m.rules.save}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3" scope="col">
                {m.rules.type}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.rules.scope}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.rules.classification}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.rules.active}
              </th>
            </tr>
          </thead>
          <tbody>
            {rules.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-zinc-500" colSpan={4}>
                  {m.rules.empty}
                </td>
              </tr>
            ) : (
              rules.map((rule) => (
                <tr key={rule.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3 font-mono text-xs">{rule.ruleType}</td>
                  <td className="px-4 py-3">{rule.scopeType}</td>
                  <td className="px-4 py-3">{rule.classification}</td>
                  <td className="px-4 py-3">{rule.isActive ? m.rules.yes : m.rules.no}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}