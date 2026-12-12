"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ScheduleGridRow } from "@/server/actions/schedule";

type Messages = {
  schedule: {
    title: string;
    subtitle: string;
    generate: string;
    generating: string;
    jobStatus: string;
    solverStatus: string;
    emptyGrid: string;
    readOnly: string;
    periodLabel: string;
    demoNoDb: string;
  };
};

type Props = {
  slug: string;
  departmentId: string;
  demo: boolean;
  canGenerate: boolean;
  period: { start: string; end: string };
  dates: string[];
  rows: ScheduleGridRow[];
  messages: Messages;
};

export function DepartmentSchedulePanel({
  slug,
  departmentId,
  demo,
  canGenerate,
  period,
  dates,
  rows,
  messages,
}: Props) {
  const m = messages.schedule;
  const [status, setStatus] = useState<string | null>(null);
  const [solverStatus, setSolverStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onGenerate = useCallback(async () => {
    setBusy(true);
    setError(null);
    setStatus("queued");
    try {
      const res = await fetch(`/api/org/${slug}/solver/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId,
          periodStart: period.start,
          periodEnd: period.end,
        }),
      });
      const data = (await res.json()) as {
        status?: string;
        solverStatus?: string;
        error?: string;
        errorMessage?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? data.errorMessage ?? "Request failed");
      }
      setStatus(data.status ?? null);
      setSolverStatus(data.solverStatus ?? null);
      const terminal = data.status === "completed" || data.status === "failed";
      const infeasible =
        (data.solverStatus ?? "").toUpperCase() === "INFEASIBLE";
      if (terminal && !infeasible && data.status === "completed") {
        window.location.reload();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  }, [slug, departmentId, period.start, period.end]);

  return (
    <div className="space-y-4">
      {demo ? (
        <p className="text-sm text-amber-800 dark:text-amber-200">{m.demoNoDb}</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {m.periodLabel}: {period.start} → {period.end}
        </p>
        {canGenerate ? (
          <Button type="button" disabled={busy || demo} onClick={onGenerate}>
            {busy ? m.generating : m.generate}
          </Button>
        ) : (
          <p className="text-xs text-zinc-500">{m.readOnly}</p>
        )}
      </div>

      {status ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            {m.jobStatus}: <span className="font-medium">{status}</span>
          </div>
          {solverStatus ? (
            <div>
              {m.solverStatus}:{" "}
              <span className="font-medium">{solverStatus}</span>
            </div>
          ) : null}
          {error ? <p className="text-red-700 dark:text-red-400">{error}</p> : null}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-3 py-2 font-medium">Employee</th>
              {dates.map((d) => (
                <th key={d} className="px-2 py-2 font-medium whitespace-nowrap">
                  {d.slice(5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={dates.length + 1}
                  className="px-3 py-8 text-center text-zinc-500"
                >
                  {m.emptyGrid}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.employeeId}
                  className="border-t border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-3 py-2 font-medium whitespace-nowrap">
                    {row.employeeName}
                  </td>
                  {row.cells.map((cell) => (
                    <td key={cell.date} className="px-2 py-2">
                      {cell.shiftTypeCode ? (
                        <span
                          className="inline-block rounded px-1.5 py-0.5 text-xs font-medium text-white"
                          style={{
                            backgroundColor: cell.color ?? "#0d9488",
                          }}
                          title={
                            cell.startsAt && cell.endsAt
                              ? `${cell.startsAt} – ${cell.endsAt}`
                              : undefined
                          }
                        >
                          {cell.shiftTypeCode}
                        </span>
                      ) : (
                        <span className="text-zinc-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}