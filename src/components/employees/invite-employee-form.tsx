"use client";

import { useState } from "react";
import {
  createEmployeeInvitationAction,
  revokeEmployeeInvitationAction,
} from "@/server/actions/invitations";

type InvitationRow = {
  id: string;
  email: string;
  expiresAt: Date;
  consumedAt: Date | null;
};

type InviteEmployeeFormProps = {
  slug: string;
  invitations: InvitationRow[];
  demo: boolean;
};

export function InviteEmployeeForm({
  slug,
  invitations,
  demo,
}: InviteEmployeeFormProps) {
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h3 className="font-semibold">Employee invitations</h3>
      {demo ? (
        <p className="mt-2 text-sm text-amber-800">Requires database + migration 0001.</p>
      ) : null}
      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row"
        action={async (formData) => {
          const result = await createEmployeeInvitationAction(formData);
          if ("error" in result && result.error) {
            setError(result.error);
            setInviteUrl(null);
            return;
          }
          if ("inviteUrl" in result && result.inviteUrl) {
            setInviteUrl(result.inviteUrl);
            setError(null);
          }
        }}
      >
        <input type="hidden" name="slug" value={slug} />
        <label className="sr-only" htmlFor="invite-email">
          Email
        </label>
        <input
          id="invite-email"
          name="email"
          type="email"
          required
          placeholder="employee@example.com"
          className="flex-1 rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
        />
        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          Generate link
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      {inviteUrl ? (
        <div className="mt-3 rounded-md bg-emerald-50 p-3 text-xs dark:bg-emerald-950/40">
          <p className="font-medium">Personal invite link (single-use, 7 days)</p>
          <code className="mt-1 block break-all">{inviteUrl}</code>
          <button
            type="button"
            className="mt-2 text-emerald-800 underline"
            onClick={() => void navigator.clipboard.writeText(inviteUrl)}
          >
            Copy
          </button>
        </div>
      ) : null}
      <ul className="mt-6 space-y-2 text-sm">
        {invitations.map((inv) => (
          <li
            key={inv.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2"
          >
            <span>
              {inv.email}{" "}
              {inv.consumedAt ? (
                <span className="text-emerald-700">(accepted)</span>
              ) : (
                <span className="text-zinc-500">(pending)</span>
              )}
            </span>
            {!inv.consumedAt ? (
              <form action={revokeEmployeeInvitationAction}>
                <input type="hidden" name="slug" value={slug} />
                <input type="hidden" name="id" value={inv.id} />
                <button type="submit" className="text-xs text-red-700 underline">
                  Revoke
                </button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}