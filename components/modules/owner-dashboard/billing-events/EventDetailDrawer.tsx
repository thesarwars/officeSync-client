"use client";

import React, { useId } from "react";
import Link from "next/link";
import {
  useFloating,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingOverlay,
  FloatingFocusManager,
} from "@floating-ui/react";
import { Copy, Filter, Lock, X } from "lucide-react";
import type { BackOfficeBillingEventListItem } from "@/lib/api/backofficeApi";
import { useGetBackOfficeEventQuery } from "@/lib/api/backofficeApi";
import { useBackofficePermissions } from "@/hooks/useBackofficePermissions";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import { organizationDetailHref } from "../shared/routes";
import QueryErrorState from "../shared/QueryErrorState";
import EventSeverityPill from "./EventSeverityPill";
import EventPayloadViewer from "./EventPayloadViewer";
import {
  copyToClipboard,
  eventAmountLabel,
  formatClockTime,
} from "./eventFormatting";

interface EventDetailDrawerProps {
  /** The selected row, or `null` when the drawer is closed. */
  event: BackOfficeBillingEventListItem | null;
  onClose: () => void;
  /** Narrow the feed to this event's organization, then close. */
  onFilterOrganization: (tenantId: string) => void;
}

const CopyButton = ({ value, label }: { value: string; label: string }) => (
  <button
    type="button"
    onClick={() => {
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

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="min-w-0">
    <p className="text-xs text-gray-400">{label}</p>
    <div className="mt-1">{children}</div>
  </div>
);

const PayloadSkeleton = () => (
  <div className="flex flex-col gap-3">
    <div className="h-12 rounded-xl bg-gray-100 animate-pulse" />
    <div className="h-48 rounded-xl bg-gray-100 animate-pulse" />
  </div>
);

/**
 * The event detail drawer — a modal dialog over the feed.
 *
 * Two deliberate splits between where its content comes from:
 *
 * 1. **Metadata comes from the list row**, which already carries everything except the
 *    payload (`BackOfficeBillingEventListItem` has occurred-at, type, Stripe id, org,
 *    severity, amount and summary). So the drawer paints instantly on click and, crucially, a
 *    `read_only` operator sees the full metadata without any request being made.
 * 2. **The payload comes from `GET …/events/:id`**, which is gated on `events.payload.read`.
 *    That query is `skip`ped until a row is actually selected — the feed must not pull a
 *    payload for every row — *and* skipped entirely when the session lacks the permission,
 *    since the only thing that route adds is the payload and it would 403. Hiding the section
 *    is an affordance; STORY-032's guard is the authority either way.
 *
 * Its loading and error states are its own: a failed detail fetch shows inside this panel and
 * never blanks the feed behind it.
 */
const EventDetailDrawer = ({
  event,
  onClose,
  onFilterOrganization,
}: EventDetailDrawerProps) => {
  const titleId = useId();
  const eyebrowId = useId();
  const { canReadEventPayload } = useBackofficePermissions();

  const open = event !== null;

  const { refs, context } = useFloating({
    open,
    onOpenChange: (next) => {
      if (!next) onClose();
    },
  });
  // Pulled out so it is not accessed as `refs.*` during render.
  const { setFloating } = refs;
  // Escape and an outside press both close. `useRole` puts `role="dialog"` on the panel and
  // `FloatingFocusManager` traps focus inside it and restores it to the row on close.
  const dismiss = useDismiss(context, { outsidePressEvent: "mousedown" });
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps } = useInteractions([dismiss, role]);

  const detailQuery = useGetBackOfficeEventQuery(event?.id ?? "", {
    skip: !open || !canReadEventPayload,
  });

  if (!open) return null;

  const clock = formatClockTime(event.occurredAt);
  const amount = eventAmountLabel(event.amountCents, event.currency);
  const workspaceName = event.workspaceName || null;

  /**
   * `currentData`, **not** `data`. RTK Query keeps serving the previous arg's payload while a
   * request for a new one is in flight, and `isLoading` is false in that window because it
   * requires `!hasData` — so reading `data` here would pair the newly-clicked event's
   * metadata with the *previously* clicked event's payload, which is the single most
   * misleading thing this drawer could render. `currentData` is the field that goes undefined
   * across an arg change, so the skeleton holds until the right payload lands.
   */
  const detail = detailQuery.currentData;

  return (
    <FloatingPortal>
      <FloatingOverlay lockScroll className="z-[200] bg-gray-950/40">
        <FloatingFocusManager context={context} modal returnFocus>
          <div
            ref={setFloating}
            {...getFloatingProps()}
            // Both ids, so the dialog announces as "Billing event —
            // invoice.payment_failed" rather than as a bare Stripe type string with no
            // indication of what screen it belongs to.
            aria-labelledby={`${eyebrowId} ${titleId}`}
            aria-modal="true"
            className="fixed inset-y-0 right-0 w-full sm:max-w-xl bg-white shadow-2xl flex flex-col outline-none"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-100">
              <div className="min-w-0">
                <p
                  id={eyebrowId}
                  className="text-xs font-semibold uppercase tracking-wide text-gray-400"
                >
                  Billing event
                </p>
                <h2
                  id={titleId}
                  className="text-base font-semibold text-gray-950 font-mono break-all"
                >
                  {event.eventType}
                </h2>
                <div className="mt-2 flex items-center gap-2">
                  <EventSeverityPill severity={event.severity} />
                  <span className="text-xs text-gray-400">
                    {formatDate(event.occurredAt)}
                    {clock === null ? "" : ` at ${clock}`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close event details"
                className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer shrink-0"
              >
                <X aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
              {/* Summary — API-supplied text, rendered as a text child only. */}
              <p className="text-sm text-gray-700">{event.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                <Field label="Occurred at">
                  <p className="text-sm text-gray-900">
                    {formatDate(event.occurredAt)}
                    {clock === null ? "" : ` · ${clock}`}
                  </p>
                </Field>

                <Field label="Event type">
                  <p className="text-sm text-gray-900 font-mono break-all">
                    {event.eventType}
                  </p>
                </Field>

                <Field label="Stripe event id">
                  {event.stripeEventId ? (
                    <div className="flex items-center gap-2">
                      <p
                        className="text-sm text-gray-900 font-mono truncate"
                        title={event.stripeEventId}
                      >
                        {event.stripeEventId}
                      </p>
                      <CopyButton
                        value={event.stripeEventId}
                        label="Stripe event id"
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">
                      No Stripe event id recorded
                    </p>
                  )}
                </Field>

                <Field label="Amount">
                  {amount === null ? (
                    <p className="text-sm text-gray-400">
                      This event carries no amount
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-gray-900">{amount}</p>
                  )}
                </Field>

                <Field label="Organization">
                  {event.tenantId === null ? (
                    <p className="text-sm text-gray-400">
                      Not resolved to an organization
                    </p>
                  ) : (
                    <div className="flex flex-col gap-1 items-start">
                      <Link
                        href={organizationDetailHref(event.tenantId)}
                        className={`text-sm font-medium hover:underline ${
                          event.tenantDeleted
                            ? "text-gray-500 line-through"
                            : "text-blue-600"
                        }`}
                      >
                        {workspaceName ?? "Unnamed organization"}
                      </Link>
                      {event.tenantDeleted && (
                        <span className="text-xs text-red-600">
                          Deleted workspace — its billing history is still
                          readable
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onFilterOrganization(event.tenantId ?? "");
                          onClose();
                        }}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                      >
                        <Filter aria-hidden="true" className="w-3.5 h-3.5" />
                        Show only this organization&apos;s events
                      </button>
                    </div>
                  )}
                </Field>

                <Field label="Internal event id">
                  <div className="flex items-center gap-2">
                    <p
                      className="text-sm text-gray-900 font-mono truncate"
                      title={event.id}
                    >
                      {event.id}
                    </p>
                    <CopyButton value={event.id} label="Internal event id" />
                  </div>
                </Field>
              </div>

              <div className="pt-5 border-t border-gray-100">
                {!canReadEventPayload ? (
                  /*
                    Affordance only. The section is hidden because this session's permission
                    list has no `events.payload.read`, and the detail request is skipped so no
                    403 is issued for a route whose only extra field is the payload. The
                    backend guard remains the authority if the request is ever forced.
                  */
                  <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                    <Lock
                      aria-hidden="true"
                      className="w-4 h-4 text-gray-400 shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Payload hidden for this account
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Reading event payloads needs the{" "}
                        <span className="font-mono">events.payload.read</span>{" "}
                        permission, which this staff role does not hold. All of
                        the event metadata above is still available.
                      </p>
                    </div>
                  </div>
                ) : detailQuery.isError ? (
                  <div className="rounded-xl border border-gray-200">
                    <QueryErrorState
                      title="Could not load the event payload."
                      description="The payload request failed — this is not an empty payload. The event metadata above came from the feed and is unaffected."
                      onRetry={() => {
                        void detailQuery.refetch();
                      }}
                    />
                  </div>
                ) : detailQuery.isLoading || !detail ? (
                  <PayloadSkeleton />
                ) : (
                  <EventPayloadViewer
                    payload={detail.payload}
                    payloadTruncated={detail.payloadTruncated}
                    payloadUnparseable={detail.payloadUnparseable}
                  />
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                This view is read-only. There is no replay, re-deliver, dismiss
                or acknowledge action — events are a record of what Stripe sent.
              </p>
            </div>
          </div>
        </FloatingFocusManager>
      </FloatingOverlay>
    </FloatingPortal>
  );
};

export default EventDetailDrawer;
