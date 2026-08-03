import React from "react";
import type { BackOfficeSubscriptionStatus } from "@/lib/api/backofficeApi";

interface StatusPresentation {
  label: string;
  /** Chip background + text colour. */
  chip: string;
  /** Leading dot colour. */
  dot: string;
}

/**
 * Keyed by the whole `BackOfficeSubscriptionStatus` union rather than looked up with a
 * fallback, so adding a member to the union in `backofficeApi.ts` stops this file compiling
 * until the status has been given a presentation.
 *
 * That is a guarantee about the *union*, not about the wire. `BackOfficeSubscriptionStatus`
 * is hand-maintained here in the client while the values come from the backend's
 * `subscription_status` pgEnum, and the two are deployed separately — a value added there
 * reaches this component without failing any build. Hence `presentationFor` below: the
 * compile-time totality catches the change we make ourselves, the runtime fallback catches
 * the one the backend makes without us.
 *
 * The shape (dot + rounded chip) and the colour ramp are the ones `UsersTable`'s local
 * `StatusPill` and `RecentTransactions` already use — a new palette here would make the
 * same subscription read differently on two back-office screens.
 */
const STATUS_PRESENTATION: Record<
  BackOfficeSubscriptionStatus,
  StatusPresentation
> = {
  active: {
    label: "Active",
    chip: "bg-green-50 text-green-600",
    dot: "bg-green-500",
  },
  trial: {
    label: "Trial",
    chip: "bg-blue-50 text-blue-600",
    dot: "bg-blue-500",
  },
  past_due: {
    label: "Past due",
    chip: "bg-amber-50 text-amber-600",
    dot: "bg-amber-500",
  },
  suspended: {
    label: "Suspended",
    chip: "bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
  canceled: {
    label: "Canceled",
    chip: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
  // The backend's synthetic status for a tenant with no `subscriptions` row at all. It is
  // labelled "Free" because that is the tier the operator is looking at; "none" reads as
  // missing data and would send them hunting for a record that was never meant to exist.
  none: {
    label: "Free",
    chip: "bg-purple-50 text-purple-600",
    dot: "bg-purple-500",
  },
};

/**
 * Every status the union carries, in the order a filter menu should list them.
 *
 * Derived from `STATUS_PRESENTATION` rather than hand-listed: a status added to the union
 * must be given a presentation above or this file stops compiling, and deriving the list from
 * it means that status also reaches the filter controls — instead of becoming a value the
 * tables can render but no operator can filter by. `Object.keys` is the one place a widening
 * assertion is unavoidable; it is sound because the object is typed as a total `Record`.
 */
export const SUBSCRIPTION_STATUS_VALUES = Object.keys(
  STATUS_PRESENTATION,
) as BackOfficeSubscriptionStatus[];

/**
 * The presentation for a status that arrived over the wire, which is `string` no matter what
 * the union says. An unrecognised value renders as a neutral pill carrying the raw text: the
 * operator sees "the backend calls this `unpaid` and this screen has no styling for it",
 * which is recoverable. Indexing the `Record` directly would hand `undefined` to the template
 * literal below and throw, taking down the whole table over one unknown cell.
 */
const presentationFor = (status: string): StatusPresentation =>
  STATUS_PRESENTATION[status as BackOfficeSubscriptionStatus] ?? {
    label: status,
    chip: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  };

/** The pill's own label, so filter menus and the table cannot disagree on wording. */
export const subscriptionStatusLabel = (
  status: BackOfficeSubscriptionStatus,
): string => presentationFor(status).label;

/** Narrow an arbitrary query-string value onto the union. */
export const isSubscriptionStatus = (
  value: string,
): value is BackOfficeSubscriptionStatus =>
  SUBSCRIPTION_STATUS_VALUES.some((status) => status === value);

const SubscriptionStatusPill = ({
  status,
}: {
  status: BackOfficeSubscriptionStatus;
}) => {
  const presentation = presentationFor(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${presentation.chip}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${presentation.dot}`} />
      {presentation.label}
    </span>
  );
};

export default SubscriptionStatusPill;
