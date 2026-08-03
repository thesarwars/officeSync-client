"use client";

import React from "react";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type {
  BackOfficeOrganizationCustomer,
  BackOfficeOrganizationPerson,
} from "@/lib/api/backofficeApi";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

/**
 * `displayName` and `email` are `NOT NULL` on the backend, so the degenerate value that
 * actually reaches this screen is `""`, not `null` — `??` would let it through and render a
 * blank line, or an avatar with no initial in it. Anything falsy is treated as absent.
 */
const orNull = (value: string | null | undefined): string | null =>
  value || null;

/**
 * Copy one identifier to the clipboard.
 *
 * `navigator.clipboard` is `undefined` on any non-secure origin — which includes the
 * `http://<lan-ip>:3000` a back-office operator reaches a colleague's dev server on — and its
 * promise rejects when the document is not focused or permission is refused. Both paths land
 * in the same `catch`, so a failed copy tells the operator to select the value by hand instead
 * of silently doing nothing and leaving an unhandled rejection in the console.
 */
const copyToClipboard = async (value: string, label: string): Promise<void> => {
  try {
    const clipboard = navigator.clipboard;
    if (!clipboard) throw new Error("Clipboard API unavailable");
    await clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  } catch {
    toast.error(
      `Could not copy the ${label.toLowerCase()} — select it and copy manually.`,
    );
  }
};

const CopyButton = ({ value, label }: { value: string; label: string }) => (
  <button
    type="button"
    onClick={() => {
      // Fire-and-forget: `copyToClipboard` never rejects, so there is no rejection to
      // propagate out of the handler.
      void copyToClipboard(value, label);
    }}
    // The button has no text of its own, and the value beside it is the only context a
    // screen-reader user would otherwise get.
    aria-label={`Copy ${label.toLowerCase()}: ${value}`}
    title={`Copy ${label.toLowerCase()}`}
    className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer shrink-0"
  >
    <Copy aria-hidden="true" className="w-3.5 h-3.5" />
  </button>
);

/**
 * Initials only, never `person.avatarUrl`.
 *
 * The avatar URLs are on hosts that are not in `next.config.ts`'s image `remotePatterns`, and
 * that file carries unrelated uncommitted work this story must not touch — a `next/image`
 * pointing at one would throw at runtime, and a bare `<img>` trips `next/no-img-element`. The
 * initial is the same treatment `SubscriptionsTable` gives every row, so the two screens stay
 * consistent regardless.
 */
const Avatar = ({ label }: { label: string }) => (
  <span
    aria-hidden="true"
    className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 text-white text-sm font-semibold shrink-0"
  >
    {label.charAt(0).toUpperCase()}
  </span>
);

const PersonRow = ({
  person,
  role,
}: {
  person: BackOfficeOrganizationPerson;
  role: string;
}) => {
  const name = orNull(person.displayName);
  const email = orNull(person.email);

  return (
    <div className="flex items-start gap-3">
      <Avatar label={name ?? email ?? "?"} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-gray-900 truncate">
            {name ?? "Unnamed user"}
          </p>
          <span className="text-xs text-gray-400">{role}</span>
          {person.isMicrosoftAccount && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
              Microsoft account
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2">
          {email ? (
            <>
              <p className="text-sm text-gray-600 truncate" title={email}>
                {email}
              </p>
              <CopyButton value={email} label="Email address" />
            </>
          ) : (
            <p className="text-sm text-gray-400">No email on record</p>
          )}
        </div>

        <p className="mt-1 text-xs text-gray-400">
          {person.lastSeenAt
            ? `Last seen ${formatDate(person.lastSeenAt)}`
            : "Never signed in"}
        </p>
      </div>
    </div>
  );
};

/** One Stripe identifier, with its copy action. */
const IdRow = ({
  label,
  value,
  emptyCopy,
}: {
  label: string;
  value: string | null;
  /** What the absence means, said plainly — never an empty cell. */
  emptyCopy: string;
}) => {
  const id = orNull(value);

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        {id ? (
          <p className="text-sm text-gray-900 font-mono truncate" title={id}>
            {id}
          </p>
        ) : (
          <p className="text-sm text-gray-400">{emptyCopy}</p>
        )}
      </div>
      {id && <CopyButton value={id} label={label} />}
    </div>
  );
};

const OrgPayerCardSkeleton = () => (
  <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
    <div className="h-5 w-40 rounded bg-gray-100 animate-pulse" />
    <div className="mt-4 flex items-start gap-3">
      <span className="w-10 h-10 rounded-full bg-gray-100 animate-pulse shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <span className="h-4 w-40 rounded bg-gray-100 animate-pulse" />
        <span className="h-3 w-56 rounded bg-gray-50 animate-pulse" />
      </div>
    </div>
    <div className="mt-6 flex flex-col gap-3">
      <span className="h-4 w-48 rounded bg-gray-100 animate-pulse" />
      <span className="h-4 w-56 rounded bg-gray-100 animate-pulse" />
    </div>
  </section>
);

interface OrgPayerCardProps {
  payer: BackOfficeOrganizationPerson | null;
  /** The workspace has no owner row at all — `payer` is null and the read still succeeded. */
  payerMissing: boolean;
  billingContacts: BackOfficeOrganizationPerson[];
  customer: BackOfficeOrganizationCustomer | undefined;
  /** No payload has landed yet. */
  isLoading: boolean;
}

const OrgPayerCard = ({
  payer,
  payerMissing,
  billingContacts,
  customer,
  isLoading,
}: OrgPayerCardProps) => {
  if (isLoading || !customer) {
    return <OrgPayerCardSkeleton />;
  }

  // The backend's `billingContacts` is "the admin members who could also act on billing", and
  // the owner is generally an admin too — listing them twice would suggest two people to
  // contact where there is one.
  const additionalContacts = billingContacts.filter(
    (contact) => contact.userId !== payer?.userId,
  );

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6 flex flex-col gap-5">
      <div>
        <h2 className="text-base font-semibold text-gray-950">
          Payer &amp; customer
        </h2>
        <p className="mt-0.5 text-sm text-gray-500">
          Who is on the hook for this workspace&apos;s bill.
        </p>
      </div>

      {payer ? (
        <PersonRow person={payer} role="Workspace owner" />
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 px-4 py-5">
          <p className="text-sm font-medium text-gray-900">
            No owner on record
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {payerMissing
              ? "This workspace has no owner row, so there is nobody to bill or contact. The admins below are the closest thing to a billing contact."
              : "The organization detail read returned no payer for this workspace."}
          </p>
        </div>
      )}

      {additionalContacts.length > 0 && (
        <div className="flex flex-col gap-4 pt-1 border-t border-gray-100">
          <p className="pt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Additional billing contacts
          </p>
          {additionalContacts.map((contact) => (
            <PersonRow
              key={contact.userId}
              person={contact}
              role="Workspace admin"
            />
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 pt-4 border-t border-gray-100">
        <IdRow
          label="Stripe customer ID"
          value={customer.stripeCustomerId}
          emptyCopy="No Stripe customer — this workspace has never checked out"
        />
        <IdRow
          label="Stripe subscription ID"
          value={customer.stripeSubscriptionId}
          emptyCopy="No Stripe subscription on record"
        />

        {customer.stripeDashboardUrl && (
          <a
            href={customer.stripeDashboardUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View this customer in the Stripe dashboard (opens in a new tab)"
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            View in Stripe
            <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </section>
  );
};

export default OrgPayerCard;
