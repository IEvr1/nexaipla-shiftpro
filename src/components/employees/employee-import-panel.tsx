"use client";

import { useState } from "react";
import { importEmployeesCsv, type CsvEmployeeRow } from "@/server/actions/employees";

type EmployeeImportPanelProps = {
  slug: string;
};

export function EmployeeImportPanel({ slug }: EmployeeImportPanelProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  async function onFile(file: File) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length);
    if (lines.length < 2) {
      setMessage("CSV needs a header row and at least one employee.");
      return;
    }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const rows: CsvEmployeeRow[] = [];
    for (const line of lines.slice(1)) {
      const cols = line.split(",");
      const record: Record<string, string> = {};
      headers.forEach((h, i) => {
        record[h] = (cols[i] ?? "").trim();
      });
      rows.push({
        employee_number: record.employee_number ?? "",
        first_name: record.first_name ?? "",
        last_name: record.last_name ?? "",
        email: record.email,
      });
    }
    const result = await importEmployeesCsv(slug, rows);
    if ("error" in result && result.error) {
      setMessage(result.error);
      return;
    }
    setMessage(`Imported ${result.imported} employees.`);
    setErrors(result.errors ?? []);
  }

  return (
    <div id="import" className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h3 className="font-semibold">Import employees (CSV)</h3>
      <p className="mt-2 text-sm text-zinc-600">
        Download the{" "}
        <a
          className="font-medium text-emerald-700 underline"
          href={`/api/org/${slug}/employees/template`}
        >
          CSV template
        </a>
        . Columns: employee_number, first_name, last_name, email (optional).
      </p>
      <label className="mt-4 flex cursor-pointer flex-col gap-2 text-sm">
        <span className="font-medium">Upload CSV</span>
        <input
          type="file"
          accept=".csv,text/csv"
          className="text-sm"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              void onFile(f);
            }
          }}
        />
      </label>
      {message ? <p className="mt-3 text-sm text-emerald-800">{message}</p> : null}
      {errors.length ? (
        <ul className="mt-2 list-disc pl-5 text-xs text-amber-800">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}