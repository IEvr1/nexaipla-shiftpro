import Link from "next/link";
import { EmployeeImportPanel } from "@/components/employees/employee-import-panel";
import { InviteEmployeeForm } from "@/components/employees/invite-employee-form";
import { listEmployees } from "@/server/actions/employees";
import { listEmployeeInvitations } from "@/server/actions/invitations";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { isOrgAdmin } from "@/server/auth/rbac";
import { redirect } from "next/navigation";

type EmployeesProps = PageProps<"/org/[slug]/employees">;

export default async function EmployeesPage(props: EmployeesProps) {
  const { slug } = await props.params;
  const q =
    props.searchParams && "q" in props.searchParams
      ? String((props.searchParams as { q?: string }).q ?? "")
      : "";
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx && !isOrgAdmin(ctx.membership.role)) {
    redirect(`/org/${slug}/overview`);
  }

  const { employees, demo: employeesDemo } = await listEmployees(slug, q);
  const { invitations, demo: invitesDemo } = await listEmployeeInvitations(slug);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Employees</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Directory, invitations, and CSV import (MVP).
          </p>
        </div>
        <Link
          href={`/org/${slug}/employees/new`}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          Add employee
        </Link>
      </header>

      <form className="flex gap-2" action={`/org/${slug}/employees`}>
        <label className="sr-only" htmlFor="employee-search">
          Search employees
        </label>
        <input
          id="employee-search"
          name="q"
          defaultValue={q}
          placeholder="Search name or number…"
          className="flex-1 rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
        />
        <button type="submit" className="rounded-md border px-4 py-2 text-sm">
          Search
        </button>
      </form>

      {employeesDemo ? (
        <p className="text-sm text-amber-800">Demo mode — no database connection.</p>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3" scope="col">
                Number
              </th>
              <th className="px-4 py-3" scope="col">
                Name
              </th>
              <th className="px-4 py-3" scope="col">
                Email
              </th>
              <th className="px-4 py-3" scope="col">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-zinc-500" colSpan={4}>
                  No employees yet.
                </td>
              </tr>
            ) : (
              employees.map((e) => (
                <tr key={e.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3 font-mono text-xs">{e.employeeNumber}</td>
                  <td className="px-4 py-3">
                    {e.firstName} {e.lastName}
                  </td>
                  <td className="px-4 py-3">{e.email ?? "—"}</td>
                  <td className="px-4 py-3 capitalize">{e.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <InviteEmployeeForm
        slug={slug}
        demo={invitesDemo}
        invitations={invitations.map((i) => ({
          ...i,
          expiresAt: new Date(i.expiresAt),
          consumedAt: i.consumedAt ? new Date(i.consumedAt) : null,
        }))}
      />

      <EmployeeImportPanel slug={slug} />
    </div>
  );
}