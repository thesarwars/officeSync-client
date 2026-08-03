"use client";

import React from "react";
import { Search, TriangleAlert, X } from "lucide-react";
import type { BackOfficeEventTypeCount } from "@/lib/api/backofficeApi";
import EventTypeFilterDropdown from "./EventTypeFilterDropdown";

interface EventFiltersBarProps {
  /** The uncommitted search text. The URL carries the debounced value; this is the input. */
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;

  eventTypeOptions: readonly BackOfficeEventTypeCount[];
  isEventTypesLoading: boolean;
  isEventTypesError: boolean;
  selectedEventTypes: readonly string[];
  onEventTypesChange: (next: string[]) => void;

  /** The applied `tenantId`, or "" when the feed is not narrowed to one organization. */
  tenantId: string;
  /**
   * The workspace name for `tenantId`, matched **by id** against the rows currently held.
   * `null` when no held row carries that id — the chip then falls back to the id itself
   * rather than to a name that might belong to a different organization.
   */
  tenantLabel: string | null;
  onClearTenant: () => void;

  /** `YYYY-MM-DD`, straight from `<input type="date">`, or "". */
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;

  onlyFailures: boolean;
  onOnlyFailuresChange: (value: boolean) => void;

  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const CONTROL =
  "h-10 px-3 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors";

/**
 * Every control on this bar writes straight to the URL through its handler — nothing here
 * holds applied filter state of its own, so a shared link reproduces the exact view and a
 * refresh survives it. The one piece of local state in play is the search *draft*, which the
 * page owns and debounces before it reaches the URL.
 *
 * There is deliberately no free-text organization box. `tenantId` is a UUID the backend
 * validates with `@IsUUID`, so a half-typed one would 400 the whole feed; the organization
 * filter is set from a row's "only this organization" action (or from a shared link) and
 * cleared from the chip below. Narrowing by workspace *name* is what the search box does.
 */
const EventFiltersBar = ({
  searchDraft,
  onSearchDraftChange,
  eventTypeOptions,
  isEventTypesLoading,
  isEventTypesError,
  selectedEventTypes,
  onEventTypesChange,
  tenantId,
  tenantLabel,
  onClearTenant,
  from,
  to,
  onFromChange,
  onToChange,
  onlyFailures,
  onOnlyFailuresChange,
  hasActiveFilters,
  onClearFilters,
}: EventFiltersBarProps) => {
  // Both ends are optional and independently set, so an operator can leave the range open at
  // either end. A backwards range is a valid request that simply matches nothing, which reads
  // as "no events" — so it is called out rather than left to look like an empty feed.
  const rangeInverted = from !== "" && to !== "" && from > to;

  return (
    <div className="flex flex-col gap-3 p-4 border-b border-gray-100">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative w-full lg:max-w-xs">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          />
          <input
            value={searchDraft}
            onChange={(event) => onSearchDraftChange(event.target.value)}
            aria-label="Search events"
            placeholder="Search Stripe event id or workspace name"
            className={`${CONTROL} w-full pl-9 pr-3 placeholder:text-gray-400`}
          />
        </div>

        <EventTypeFilterDropdown
          options={eventTypeOptions}
          isLoading={isEventTypesLoading}
          isError={isEventTypesError}
          selected={selectedEventTypes}
          onChange={onEventTypesChange}
        />

        <div className="flex items-center gap-2">
          <label
            htmlFor="events-from"
            className="text-xs text-gray-500 whitespace-nowrap"
          >
            From
          </label>
          <input
            id="events-from"
            type="date"
            value={from}
            // Sent to the API exactly as typed. The backend validates `from`/`to` with
            // `IsParsableDateString` and extends a date-only `to` to end-of-day itself, so
            // reformatting here would only risk disagreeing with it.
            onChange={(event) => onFromChange(event.target.value)}
            max={to || undefined}
            className={`${CONTROL} w-full sm:w-auto`}
          />
          <label
            htmlFor="events-to"
            className="text-xs text-gray-500 whitespace-nowrap"
          >
            To
          </label>
          <input
            id="events-to"
            type="date"
            value={to}
            onChange={(event) => onToChange(event.target.value)}
            min={from || undefined}
            className={`${CONTROL} w-full sm:w-auto`}
          />
        </div>

        <button
          type="button"
          onClick={() => onOnlyFailuresChange(!onlyFailures)}
          aria-pressed={onlyFailures}
          className={`h-10 px-3.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer whitespace-nowrap ${
            onlyFailures
              ? "bg-red-50 border-red-200 text-red-600"
              : "bg-gray-100 border-gray-200 text-gray-950 hover:bg-gray-50"
          }`}
        >
          <TriangleAlert aria-hidden="true" className="w-4 h-4" />
          Failures only
        </button>
      </div>

      {(tenantId !== "" || hasActiveFilters || rangeInverted) && (
        <div className="flex flex-wrap items-center gap-2">
          {tenantId !== "" && (
            <span className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium max-w-full">
              <span className="truncate" title={tenantId}>
                Organization: {tenantLabel ?? tenantId}
              </span>
              <button
                type="button"
                onClick={onClearTenant}
                aria-label="Clear the organization filter"
                className="p-0.5 rounded-full hover:bg-blue-100 transition-colors cursor-pointer shrink-0"
              >
                <X aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {rangeInverted && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-medium">
              <TriangleAlert aria-hidden="true" className="w-3.5 h-3.5" />
              The start date is after the end date, so this range can match
              nothing.
            </span>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EventFiltersBar;
