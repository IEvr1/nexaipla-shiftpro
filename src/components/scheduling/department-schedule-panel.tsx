"use client";

import {
  useCallback,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import type {
  ScheduleGridRow,
  ScheduleShiftTypeOption,
} from "@/server/actions/schedule";
import {
  publishDepartmentScheduleAction,
  updateScheduleCellAction,
  validateDepartmentScheduleAction,
} from "@/server/actions/schedule";
import type { ValidationIssue } from "@/server/scheduling/validate-schedule";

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
    versionDraft: string;
    versionPublished: string;
    clearShift: string;
    validate: string;
    validating: string;
    publish: string;
    publishing: string;
    validationSummary: string;
    blockingCount: string;
    warningCount: string;
    publishBlocked: string;
    publishSuccess: string;
    noScheduleToPublish: string;
    editHint: string;
  };
};

type Props = {
  slug: string;
  departmentId: string;
  demo: boolean;
  canGenerate: boolean;
  canEdit: boolean;
  versionState: string | null;
  shiftTypes: ScheduleShiftTypeOption[];
  period: { start: string; end: string };
  dates: string[];
  rows: ScheduleGridRow[];
  messages: Messages;
};

function issueList(
  label: string,
  items: ValidationIssue[],
): ReactNode {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="space-y-1">
      <p className="font-medium text-zinc-800 dark:text-zinc-200">{label}</p>
      <ul className="list-disc space-y-0.5 pl-5 text-zinc-700 dark:text-zinc-300">
        {items.slice(0, 8).map((issue, i) => (
          <li key={`${issue.code}-${i}`}>{issue.message}</li>
        ))}
        {items.length > 8 ? (
          <li className="list-none text-zinc-500">…and {items.length - 8} more</li>
        ) : null}
      </ul>
    </div>
  );
}

export function DepartmentSchedulePanel({
  slug,
  departmentId,
  demo,
  canGenerate,
  canEdit,
  versionState,
  shiftTypes,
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const [blocking, setBlocking] = useState<ValidationIssue[]>([]);
  const [warnings, setWarnings] = useState<ValidationIssue[]>([]);
  const [pendingCell, setPendingCell] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const versionLabel =
    versionState === "published"
      ? m.versionPublished
      : versionState === "draft"
        ? m.versionDraft
        : null;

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

  const onValidate = useCallback(() => {
    setFeedback(null);
    startTransition(async () => {
      const result = await validateDepartmentScheduleAction(slug, departmentId);
      if (!result) {
        setBlocking([]);
        setWarnings([]);
        setFeedback(m.noScheduleToPublish);
        return;
      }
      if ("error" in result) {
        setFeedback(result.error);
        return;
      }
      setBlocking(result.blocking);
      setWarnings(result.warnings);
      setFeedback(
        result.blocking.length === 0
          ? `${m.validationSummary}: ${result.warnings.length} ${m.warningCount}`
          : `${m.blockingCount}: ${result.blocking.length}`,
      );
    });
  }, [slug, departmentId, m]);

  const onPublish = useCallback(() => {
    setFeedback(null);
    startTransition(async () => {
      const result = await publishDepartmentScheduleAction(slug, departmentId);
      if (result.ok) {
        setFeedback(m.publishSuccess);
        window.location.reload();
        return;
      }
      if (result.validation) {
        setBlocking(result.validation.blocking);
        setWarnings(result.validation.warnings);
      }
      setFeedback(result.error === "Validation failed" ? m.publishBlocked : result.error);
    });
  }, [slug, departmentId, m]);

  const onCellChange = useCallback(
    (employeeId: string, dateIso: string, value: string) => {
      const shiftTypeId = value === "" ? null : value;
      const key = `${employeeId}:${dateIso}`;
      setPendingCell(key);
      setFeedback(null);
      startTransition(async () => {
        const result = await updateScheduleCellAction({
          slug,
          departmentId,
          employeeId,
          dateIso,
          shiftTypeId,
        });
        setPendingCell(null);
        if (!result.ok) {
          setFeedback(result.error ?? "Update failed");
          return;
        }
        window.location.reload();
      });
    },
    [slug, departmentId],
  );

  const rowBusy = isPending && pendingCell !== null;

  return (
    <div className="space-y-4">
      {demo ? (
        <p className="text-sm text-amber-800 dark:text-amber-200">{m.demoNoDb}</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {m.periodLabel}: {period.start} → {period.end}
          </p>
          {versionLabel ? (
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              {versionLabel}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canEdit && !demo ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={onValidate}
              >
                {isPending && !pendingCell ? m.validating : m.validate}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending || versionState === "published"}
                onClick={onPublish}
              >
                {isPending && !pendingCell ? m.publishing : m.publish}
              </Button>
            </>
          ) : null}
          {canGenerate ? (
            <Button type="button" disabled={busy || demo || rowBusy} onClick={onGenerate}>
              {busy ? m.generating : m.generate}
            </Button>
          ) : (
            <p className="text-xs text-zinc-500">{m.readOnly}</p>
          )}
        </div>
      </div>

      {canEdit && !demo ? (
        <p className="text-xs text-zinc-500">{m.editHint}</p>
      ) : null}

      {feedback ? (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">{feedback}</p>
      ) : null}

      {blocking.length > 0 || warnings.length > 0 ? (
        <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
          {issueList(m.blockingCount, blocking)}
          {issueList(m.warningCount, warnings)}
        </div>
      ) : null}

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
                  {row.cells.map((cell) => {
                    const cellKey = `${row.employeeId}:${cell.date}`;
                    const editing =
                      canEdit && !demo && shiftTypes.length > 0;
                    if (editing) {
                      return (
                        <td key={cell.date} className="px-1 py-1">
                          <select
                            className="max-w-[4.5rem] rounded border border-zinc-200 bg-white px-1 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                            disabled={rowBusy && pendingCell === cellKey}
                            value={cell.shiftTypeId ?? ""}
                            onChange={(e) =>
                              onCellChange(
                                row.employeeId,
                                cell.date,
                                e.target.value,
                              )
                            }
                            aria-label={`Shift ${row.employeeName} ${cell.date}`}
                          >
                            <option value="">{m.clearShift}</option>
                            {shiftTypes.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.code}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    }
                    return (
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
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}