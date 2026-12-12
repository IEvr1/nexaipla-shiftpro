import { createEmployeeAction } from "@/server/actions/employees";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { isOrgAdmin } from "@/server/auth/rbac";
import { redirect } from "next/navigation";
import Link from "next/link";

type NewEmployeeProps = PageProps<"/org/[slug]/employees/new">;

export default async function NewEmployeePage({ params }: NewEmployeeProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx && !isOrgAdmin(ctx.membership.role)) {
    redirect(`/org/${slug}/overview`);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Add employee</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Org admin only. Accounts can be linked later via invitation.
        </p>
      </header>
      <form action={createEmployeeAction} className="space-y-4">
        <input type="hidden" name="slug" value={slug} />
        <Field label="Employee number" name="employeeNumber" required />
        <Field label="First name" name="firstName" required />
        <Field label="Last name" name="lastName" required />
        <Field label="Email (optional)" name="email" type="email" />
        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          Save employee
        </button>
      </form>
      <Link href={`/org/${slug}/employees`} className="text-sm text-emerald-700 underline">
        Back to directory
      </Link>
    </div>
  );
}

function Field({
  label,
  name,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
}) {
  const id = `emp-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
      />
    </div>
  );
}