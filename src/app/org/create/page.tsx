import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createOrganizationAction } from "@/server/actions/organization";
import { isClerkConfigured } from "@/lib/clerk-env";

export default async function CreateOrgPage() {
  if (!isClerkConfigured()) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16">
        <h1 className="text-2xl font-semibold">Create organization</h1>
        <p className="mt-2 text-sm text-amber-800">
          Configure Clerk to create a workspace.
        </p>
      </div>
    );
  }

  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="text-2xl font-semibold">Create organization</h1>
      <p className="mt-2 text-sm text-zinc-600">
        You will be the organization admin. Workspace URLs use a unique slug.
      </p>
      <form action={createOrganizationAction} className="mt-8 space-y-4">
        <CreateField label="Organization name" name="name" required />
        <CreateField
          label="Workspace URL slug"
          name="slug"
          placeholder="acme-hospital"
        />
        <button
          type="submit"
          className="w-full rounded-md bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Create workspace
        </button>
      </form>
    </div>
  );
}

function CreateField({
  label,
  name,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
}) {
  const id = `create-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
    </div>
  );
}