"use client";

import React from "react";
import Link from "next/link";
import { Filter } from "lucide-react";
import type { BackOfficeBillingEventListItem } from "@/lib/api/backofficeApi";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import { organizationDetailHref } from "../shared/routes";
import EventSeverityPill, { eventSeverityLabel } from "./EventSeverityPill";
import { eventAmountLabel, formatClockTime } from "./eventFormatting";

interface EventsTableProps {
  rows: readonly BackOfficeBillingEventListItem[];
  /**
   * Hold the skeletons. Set by the page for the whole window in which `rows` cannot be
   * trusted to describe the current filters — see `BillingEventsPageContent`.
   */
  showSkeleton: boolean;
  /** Only used to word the empty state, and only read once `showSkeleton` is false. */
  hasActiveFilters: boolean;
  selectedEventId: string | null;
  onSelect: (event: BackOfficeBillingEventListItem) => void;
  onFilterOrganization: (tenantId: string) => void;
}

const GRID =
  "grid grid-cols-[0.9fr_0.7fr_1.4fr_1.3fr_0.8fr_2fr] gap-4 items-center";

const ROW_CHROME = "min-h-[64px] px-4 py-3 border-b border-gray-100";

const SkeletonRows = () => (
  <div>
    {Array.from({ length: 8 }, (_, index) => (
      <div key={index} className={`${GRID} ${ROW_CHROME}`}>
        <div className="flex flex-col gap-1.5">
          <span className="h-4 w-24 rounded bg-gray-100 animate-pulse" />
          <span className="h-3 w-14 rounded bg-gray-50 animate-pulse" />
        </div>
        <span className="h-6 w-16 rounded-full bg-gray-100 animate-pulse" />
        <span className="h-4 w-36 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-28 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-16 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-56 rounded bg-gray-100 animate-pulse" />
      </div>
    ))}
  </div>
);

/**
 * The organization cell.
 *
 * A soft-deleted tenant still renders, marked, with a working link:
 * `OrganizationDetailPageContent` requests its three reads with `includeDeleted: true`
 * precisely so a deleted workspace's billing history stays reachable — so this is the
 * "points at the includeDeleted view" branch, not a broken link.
 *
 * `tenantId: null` is the degenerate case the type allows. It gets plain text and no link at
 * all rather than an href with "null" in it.
 */
const OrganizationCell = ({
  row,
  onFilterOrganization,
}: {
  row: BackOfficeBillingEventListItem;
  onFilterOrganization: (tenantId: string) => void;
}) => {
  // `workspaceName` is API-supplied text, rendered as a text child only — never into an
  // href, src, style or dangerouslySetInnerHTML. Same rule for every other event field.
  const name = row.workspaceName || null;

  if (row.tenantId === null) {
    return (
      <span className="text-sm text-gray-400">Organization not resolved</span>
    );
  }

  return (
    <div className="min-w-0 flex items-center gap-1.5">
      <div className="min-w-0">
        <Link
          href={organizationDetailHref(row.tenantId)}
          // Above the row-wide overlay button below, so this click opens the organization
          // instead of the drawer.
          className={`relative z-10 block text-sm font-medium truncate hover:underline ${
            row.tenantDeleted
              ? "text-gray-500 line-through"
              : "text-gray-900"
          }`}
          title={name ?? row.tenantId}
        >
          {name ?? "Unnamed organization"}
        </Link>
        {row.tenantDeleted && (
          <span className="text-xs text-red-600">Deleted workspace</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onFilterOrganization(row.tenantId ?? "")}
        aria-label={`Show only events for ${name ?? "this organization"}`}
        title="Show only this organization's events"
        className="relative z-10 p-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer shrink-0"
      >
        <Filter aria-hidden="true" className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const EventRow = ({
  row,
  isSelected,
  onSelect,
  onFilterOrganization,
}: {
  row: BackOfficeBillingEventListItem;
  isSelected: boolean;
  onSelect: (event: BackOfficeBillingEventListItem) => void;
  onFilterOrganization: (tenantId: string) => void;
}) => {
  const clock = formatClockTime(row.occurredAt);
  const amount = eventAmountLabel(row.amountCents, row.currency);

  return (
    <div
      className={`relative ${GRID} ${ROW_CHROME} transition-colors ${
        isSelected ? "bg-blue-50/60" : "hover:bg-gray-50"
      }`}
    >
      {/*
        A transparent button covering the row, rather than a `div role="button"` wrapping the
        cells. The organization cell has to contain a real link and a real button, and an
        element with `role="button"` must not contain interactive descendants — this keeps the
        row keyboard-operable and correctly announced without nesting controls inside a
        control. Positioned children (the link and the filter button) paint above it and get
        their own clicks; everything else falls through to this.
      */}
      <button
        type="button"
        onClick={() => onSelect(row)}
        aria-label={`View details for ${row.eventType} — ${eventSeverityLabel(
          row.severity,
        )} — ${formatDate(row.occurredAt)}`}
        title={row.summary}
        className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      />

      <div className="min-w-0">
        <p className="text-sm text-gray-900">{formatDate(row.occurredAt)}</p>
        <p className="text-xs text-gray-400">{clock ?? "Unknown time"}</p>
      </div>

      <span>
        <EventSeverityPill severity={row.severity} />
      </span>

      <p
        className="text-sm font-mono text-gray-700 truncate"
        title={row.eventType}
      >
        {row.eventType}
      </p>

      <OrganizationCell row={row} onFilterOrganization={onFilterOrganization} />

      <span className="text-sm font-medium text-gray-900">
        {amount ?? <span className="text-gray-400">—</span>}
      </span>

      <p className="text-sm text-gray-600 truncate" title={row.summary}>
        {row.summary}
      </p>
    </div>
  );
};

/**
 * The event feed. Newest first, server-side paginated by the page around it.
 *
 * Entirely read-only: the only controls in a row open the detail drawer, open the
 * organization, or narrow the feed. There is no replay, re-deliver, dismiss or acknowledge
 * action anywhere in this file.
 */
const EventsTable = ({
  rows,
  showSkeleton,
  hasActiveFilters,
  selectedEventId,
  onSelect,
  onFilterOrganization,
}: EventsTableProps) => (
  <div className="w-full overflow-x-auto">
    <div className="min-w-[1100px]">
      <div
        className={`${GRID} h-12 px-4 border-b border-gray-200 text-sm font-medium text-gray-950`}
      >
        <span>Occurred</span>
        <span>Severity</span>
        <span>Event type</span>
        <span>Organization</span>
        <span>Amount</span>
        <span>Summary</span>
      </div>

      <div>
        {showSkeleton ? (
          <SkeletonRows />
        ) : rows.length === 0 ? (
          <div className="h-60 flex items-center justify-center px-6 text-center">
            {/*
              Only ever reached once the payload has settled for the *current* args — the page
              holds skeletons over the window in which `rows` still belongs to the previous
              filters, so this sentence can never describe a feed that is actually full.
            */}
            <p className="text-sm text-gray-500">
              {hasActiveFilters
                ? "No events match these filters"
                : "No billing events have been recorded yet"}
            </p>
          </div>
        ) : (
          rows.map((row) => (
            <EventRow
              key={row.id}
              row={row}
              isSelected={row.id === selectedEventId}
              onSelect={onSelect}
              onFilterOrganization={onFilterOrganization}
            />
          ))
        )}
      </div>
    </div>
  </div>
);

export default EventsTable;
