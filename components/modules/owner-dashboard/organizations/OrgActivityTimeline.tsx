"use client";

import React from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Ban,
  CalendarX2,
  Circle,
  CircleAlert,
  CircleCheck,
  CreditCard,
  ExternalLink,
  RefreshCw,
  Sparkles,
  TriangleAlert,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type {
  BackOfficeActivityItem,
  BackOfficeActivityKind,
  BackOfficeActivityPlanRef,
  BackOfficeActivityResponse,
} from "@/lib/api/backofficeApi";
import {
  formatDate,
  formatInvoiceAmount,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import FilterDropdown, {
  type FilterOption,
  type FilterSelection,
} from "../shared/FilterDropdown";
import QueryErrorState from "../shared/QueryErrorState";
import Pagination from "../users/Pagination";

/**
 * The label for one side of a transition.
 *
 * `from`/`to` are `BackOfficeActivityPlanRef | string | null` — a plan ref on `plan.changed`,
 * a raw Stripe status string on `status.changed`, `null` on every other kind. `typeof` is the
 * discriminator: reading `.planName` off the union without narrowing compiles only because
 * `string` has no such property to collide with, and would render `undefined` on every
 * `status.changed` entry.
 *
 * On a plan ref, `planName`/`planCode` are both null when the Stripe price id maps to no local
 * plan (a plan deleted since the event) — `stripePriceId` is then the only identifier there
 * is, and the type's own comment warns that `planName` does *not* fall back to it.
 */
const transitionLabel = (
  side: BackOfficeActivityPlanRef | string | null,
): string | null => {
  if (side === null) return null;
  if (typeof side === "string") return side || null;
  return side.planName || side.planCode || side.stripePriceId || null;
};

/**
 * `A → B`, or a one-sided `To B` / `From A` when the other end is unknown.
 *
 * A missing side is never filled in with a placeholder: "Unknown → Pro" reads as a fact about
 * the subscription's previous state, when all it means is that the event did not carry one.
 */
const Transition = ({
  from,
  to,
}: {
  from: BackOfficeActivityPlanRef | string | null;
  to: BackOfficeActivityPlanRef | string | null;
}) => {
  const fromLabel = transitionLabel(from);
  const toLabel = transitionLabel(to);

  if (fromLabel === null && toLabel === null) return null;

  const chip =
    "inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-xs font-medium max-w-full truncate";

  if (fromLabel !== null && toLabel !== null) {
    return (
      <p className="mt-1.5 flex items-center gap-2 flex-wrap">
        <span className={chip} title={fromLabel}>
          {fromLabel}
        </span>
        <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 text-gray-400" />
        <span
          className={`${chip} bg-blue-50 text-blue-700`}
          title={toLabel}
        >
          {toLabel}
        </span>
      </p>
    );
  }

  return (
    <p className="mt-1.5 text-sm text-gray-600">
      {toLabel !== null ? `To ${toLabel}` : `From ${fromLabel ?? ""}`}
    </p>
  );
};

/**
 * The entry's money, or nothing.
 *
 * `currency` is nullable alongside `amountCents`, and `formatInvoiceAmount` defaults a missing
 * currency to USD — which on this screen would invent a currency for an organization that may
 * well bill in another. An amount with no currency is therefore not rendered at all; the API's
 * own `detail` line still describes the event.
 */
const amountLabel = (item: BackOfficeActivityItem): string | null =>
  item.amountCents !== null && item.currency
    ? formatInvoiceAmount(item.amountCents, item.currency)
    : null;

const AmountLine = ({
  item,
  tone,
}: {
  item: BackOfficeActivityItem;
  tone: string;
}) => {
  const amount = amountLabel(item);
  if (amount === null) return null;
  return <p className={`mt-1.5 text-sm font-semibold ${tone}`}>{amount}</p>;
};

interface ActivityPresentation {
  /** Filter-menu wording, so the menu and this file cannot disagree. */
  label: string;
  icon: LucideIcon;
  /** Chip background + icon colour for the rail node. */
  tone: string;
  /** The kind-specific line under the title. `null` when the title says it all. */
  renderBody: (item: BackOfficeActivityItem) => React.ReactNode;
}

const noBody = (): React.ReactNode => null;

/**
 * One lookup object, keyed by the whole `BackOfficeActivityKind` union, so a kind added to it
 * in `backofficeApi.ts` stops this file compiling until it has been given an icon and a
 * renderer. Same contract as `SubscriptionStatusPill`'s `STATUS_PRESENTATION`, and the same
 * caveat: that is a guarantee about the *union*, not about the wire. `kind` is derived by the
 * backend's `activity-mapper.ts` and this union is hand-maintained here, with the two deployed
 * separately — so `presentationFor` below degrades an unrecognised kind onto the `other`
 * renderer instead of handing `undefined` to a JSX tag and blanking the whole timeline.
 */
const ACTIVITY_PRESENTATION: Record<
  BackOfficeActivityKind,
  ActivityPresentation
> = {
  "subscription.started": {
    label: "Subscription started",
    icon: Sparkles,
    tone: "bg-emerald-50 text-emerald-600",
    // `from`/`to` are null on this kind, so `Transition` renders nothing — it is called
    // rather than skipped so that a backend that starts populating `to` here shows it.
    renderBody: (item) => <Transition from={item.from} to={item.to} />,
  },
  "plan.changed": {
    label: "Plan changed",
    icon: ArrowLeftRight,
    tone: "bg-blue-50 text-blue-600",
    renderBody: (item) => <Transition from={item.from} to={item.to} />,
  },
  "status.changed": {
    label: "Status changed",
    icon: RefreshCw,
    tone: "bg-amber-50 text-amber-600",
    // Both sides are raw Stripe status strings here, rendered verbatim: an operator
    // cross-referencing the Stripe dashboard needs `past_due`, not a prettified "Past due"
    // that matches nothing they can search for.
    renderBody: (item) => <Transition from={item.from} to={item.to} />,
  },
  renewed: {
    label: "Renewed",
    icon: RefreshCw,
    tone: "bg-green-50 text-green-600",
    renderBody: (item) => <AmountLine item={item} tone="text-gray-900" />,
  },
  cancel_scheduled: {
    label: "Cancellation scheduled",
    icon: CalendarX2,
    tone: "bg-amber-50 text-amber-600",
    renderBody: noBody,
  },
  cancel_reverted: {
    label: "Cancellation reverted",
    icon: Undo2,
    tone: "bg-blue-50 text-blue-600",
    renderBody: noBody,
  },
  "subscription.canceled": {
    label: "Subscription canceled",
    icon: Ban,
    tone: "bg-gray-100 text-gray-600",
    renderBody: noBody,
  },
  "invoice.paid": {
    label: "Invoice paid",
    icon: CircleCheck,
    tone: "bg-green-50 text-green-600",
    renderBody: (item) => <AmountLine item={item} tone="text-green-700" />,
  },
  "invoice.payment_failed": {
    label: "Payment failed",
    icon: CircleAlert,
    tone: "bg-red-50 text-red-600",
    renderBody: (item) => <AmountLine item={item} tone="text-red-700" />,
  },
  "card.changed": {
    label: "Card changed",
    icon: CreditCard,
    tone: "bg-indigo-50 text-indigo-600",
    renderBody: noBody,
  },
  other: {
    label: "Other",
    icon: Circle,
    tone: "bg-gray-100 text-gray-500",
    // No body: the raw Stripe event type this kind exists to surface is rendered on every
    // row's header line, so repeating it here would print it twice.
    renderBody: noBody,
  },
};

/**
 * Every kind the union carries, in the order the filter menu should list them — derived from
 * the map above so a new kind reaches the filter instead of becoming a value the timeline can
 * render but no operator can narrow by.
 */
export const ACTIVITY_KIND_VALUES = Object.keys(
  ACTIVITY_PRESENTATION,
) as BackOfficeActivityKind[];

const presentationFor = (kind: string): ActivityPresentation =>
  ACTIVITY_PRESENTATION[kind as BackOfficeActivityKind] ??
  ACTIVITY_PRESENTATION.other;

/** The presentation's own label, so the filter menu and the timeline agree on wording. */
export const activityKindLabel = (kind: string): string =>
  presentationFor(kind).label;

/** "all" is this screen's own value for "do not narrow"; it is never sent to the API. */
export type ActivityKindFilter = "all" | BackOfficeActivityKind;

const KIND_OPTIONS: readonly FilterOption<ActivityKindFilter>[] = [
  { value: "all", label: "All activity" },
  ...ACTIVITY_KIND_VALUES.map((kind) => ({
    value: kind,
    label: activityKindLabel(kind),
  })),
];

interface OrgActivityTimelineProps {
  items: BackOfficeActivityItem[];
  /**
   * The meta that arrived with `items`, or `undefined` before any payload has landed. Carries
   * `truncated` alongside the usual pagination fields — see the notice below.
   */
  meta: BackOfficeActivityResponse["meta"] | undefined;
  /** The page the operator asked for — not `meta.page`, which lags a request behind. */
  page: number;
  onPageChange: (page: number) => void;
  kind: ActivityKindFilter;
  onKindChange: (kind: ActivityKindFilter) => void;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

const SkeletonEntries = () => (
  <div className="flex flex-col gap-6 p-5">
    {Array.from({ length: 4 }, (_, index) => (
      <div key={index} className="flex gap-4">
        <span className="w-8 h-8 rounded-full bg-gray-100 animate-pulse shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <span className="h-4 w-52 rounded bg-gray-100 animate-pulse" />
          <span className="h-3 w-36 rounded bg-gray-50 animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * The organization's subscription activity, reverse-chronological and paged.
 *
 * A pager rather than a "Load more" accumulator, which the story lists as the alternative.
 * Appending pages means holding a list assembled from several payloads while RTK Query keeps
 * serving the previous one during a fetch — and the `kind` filter can change under it, so the
 * accumulated list would silently mix entries matched under two different filters. A pager
 * reads one payload at a time and cannot get into that state.
 */
const OrgActivityTimeline = ({
  items,
  meta,
  page,
  onPageChange,
  kind,
  onKindChange,
  isLoading,
  isFetching,
  isError,
  onRetry,
}: OrgActivityTimelineProps) => {
  // Same rule as the invoices table: every figure comes off the same `meta` object as the
  // entries beside it, never off the local `page`.
  const total = meta?.total ?? 0;
  const rangeStart =
    meta && items.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + items.length - 1;

  const isRefreshing = isFetching && !isLoading;

  /**
   * Show skeletons rather than any sentence composed from the current filter, because during
   * a filter change `items`/`meta` are still the PREVIOUS filter's payload (RTK Query retains
   * `data` across an arg change; only `currentData` goes undefined). An empty retained
   * payload plus a newly-cleared filter would otherwise render "No subscription activity has
   * been recorded for this organization." — the unqualified claim about the whole timeline —
   * for an organization with a full history, for the length of the round trip.
   */
  const showSkeleton = isLoading || (isFetching && items.length === 0);

  // Gated on the same window: `truncated` describes the payload that set it, so a retained
  // flag must not be shown next to a filter that has not been scanned yet.
  const truncated = !showSkeleton && (meta?.truncated ?? false);

  const emptyMessage =
    kind === "all"
      ? "No subscription activity has been recorded for this organization."
      : truncated
        ? `No "${activityKindLabel(kind)}" entries in the window that was scanned. There may be older ones.`
        : `No "${activityKindLabel(kind)}" entries in this organization's timeline.`;

  return (
    <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-950">
            Subscription activity
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            What changed on this subscription and when, newest first.
          </p>
        </div>
        <FilterDropdown
          allValue="all"
          statusOptions={KIND_OPTIONS}
          planOptions={[]}
          selection={{ status: kind, planCode: null }}
          onChange={(next: FilterSelection<ActivityKindFilter>) =>
            onKindChange(next.status)
          }
        />
      </div>

      {isError ? (
        <QueryErrorState
          title="Could not load the activity timeline."
          description="The timeline request failed — this is not an empty history. The rest of this page is loaded separately and may still be showing."
          onRetry={onRetry}
        />
      ) : (
        <>
          {/*
            `truncated` is only ever true on a filtered read: `kind` is derived from the Stripe
            payload rather than stored, so the backend matches it in memory over a bounded scan
            of history. Without this notice a filtered timeline quietly lies twice — `total`
            reads as a count when it is a lower bound, and the pager's last page reads as the
            end of the organization's history when it is only the end of the scan.
          */}
          {truncated && (
            <div className="flex items-start gap-3 px-5 py-3 bg-amber-50 border-b border-amber-100">
              <TriangleAlert
                aria-hidden="true"
                className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
              />
              <p className="text-sm text-amber-800">
                This filter is matched over a bounded scan of recent history, and
                the scan hit its limit. The count below is a{" "}
                <strong>lower bound</strong> and the pager covers only the
                scanned window — older matching entries may exist beyond it.
                Clear the filter to page through the full timeline.
              </p>
            </div>
          )}

          <div
            aria-busy={isFetching}
            className={isRefreshing ? "opacity-60 transition-opacity" : undefined}
          >
            {showSkeleton ? (
              <SkeletonEntries />
            ) : items.length === 0 ? (
              <div className="min-h-40 flex items-center justify-center px-6 py-12 text-center">
                <p className="max-w-md text-sm text-gray-500">{emptyMessage}</p>
              </div>
            ) : (
              <ol className="flex flex-col p-5">
                {items.map((item, index) => {
                  const presentation = presentationFor(item.kind);
                  const Icon = presentation.icon;
                  const isLast = index === items.length - 1;

                  return (
                    <li
                      key={item.id}
                      className={`relative flex gap-4 ${isLast ? "" : "pb-6"}`}
                    >
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-4 top-9 bottom-0 w-px -translate-x-1/2 bg-gray-200"
                        />
                      )}

                      <span
                        aria-hidden="true"
                        className={`relative z-[1] flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${presentation.tone}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4 gap-y-1">
                          <p className="text-sm font-medium text-gray-900">
                            {item.title}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            {/* The raw Stripe event type on every row, which is also what the
                                `other` kind exists to surface. `stripeEventId` rides along in
                                the tooltip — it is what an operator pastes into Stripe. */}
                            <span
                              className="text-xs text-gray-400 font-mono truncate max-w-[220px]"
                              title={
                                item.stripeEventId
                                  ? `${item.eventType} · ${item.stripeEventId}`
                                  : item.eventType
                              }
                            >
                              {item.eventType}
                            </span>
                            {/* `formatDate` is date-only, so the exact instant lives in the
                                tooltip and in `dateTime` for anything reading the markup. */}
                            <time
                              dateTime={item.occurredAt}
                              title={item.occurredAt}
                              className="text-xs text-gray-500 whitespace-nowrap"
                            >
                              {formatDate(item.occurredAt)}
                            </time>
                          </div>
                        </div>

                        {presentation.renderBody(item)}

                        {item.detail && (
                          <p className="mt-1 text-sm text-gray-500">
                            {item.detail}
                          </p>
                        )}

                        {item.invoiceUrl && (
                          <a
                            href={item.invoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open the invoice for "${item.title}" on ${formatDate(item.occurredAt)} (opens in a new tab)`}
                            className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            View invoice
                            <ExternalLink
                              aria-hidden="true"
                              className="w-3.5 h-3.5"
                            />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
            {/* Suppressed until a payload has landed, and again whenever the entries above
                are skeletons — "Showing 0–0 of 0 entries" states as fact that nothing has
                ever happened on this subscription, and a retained zero-result payload counted
                under a newly-picked filter says it about a full timeline. */}
            {meta && !showSkeleton ? (
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-medium text-gray-700">{rangeStart}</span>–
                <span className="font-medium text-gray-700">{rangeEnd}</span> of{" "}
                {truncated && "at least "}
                <span className="font-medium text-gray-700">{total}</span>{" "}
                {total === 1 ? "entry" : "entries"}
              </p>
            ) : (
              <span />
            )}
            <Pagination
              page={page}
              totalPages={meta?.totalPages ?? 1}
              onPageChange={onPageChange}
            />
          </div>
        </>
      )}
    </section>
  );
};

export default OrgActivityTimeline;
