"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Info, RefreshCw } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import {
  useGetBackOfficeEventSummaryQuery,
  useGetBackOfficeEventTypesQuery,
  useGetBackOfficeEventsQuery,
} from "@/lib/api/backofficeApi";
import type {
  BackOfficeBillingEventListItem,
  BackOfficeEventListParams,
} from "@/lib/api/backofficeApi";
import { BACK_OFFICE_STALE_SECONDS } from "../shared/queryFreshness";
import QueryErrorState from "../shared/QueryErrorState";
import Pagination from "../users/Pagination";
import { MAX_EVENT_TYPE_FILTERS } from "./eventFormatting";
import EventHealthStrip from "./EventHealthStrip";
import EventFiltersBar from "./EventFiltersBar";
import EventsTable from "./EventsTable";
import EventDetailDrawer from "./EventDetailDrawer";

const PAGE_SIZE = 25;
const SEARCH_DEBOUNCE_MS = 300;

/**
 * `/backOffice/billingEvents` — the platform-wide Stripe event monitor.
 *
 * URL-as-source-of-truth for every filter (`useSearchParams` + `router.replace(...,
 * { scroll: false })`), same contract as `SubscriptionsPageContent`, so a filtered feed is
 * shareable — which is the point when an incident is being handed to someone else.
 *
 * The screen is read-only end to end: no replay, re-deliver, dismiss or acknowledge control
 * exists anywhere in it or in any component it renders. There is no polling either; the
 * Refresh button in the header re-runs the feed, the health summary and the event-type
 * catalogue together.
 */
const BillingEventsPageContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---- URL -> filter state -------------------------------------------------------------
  // `eventType` is repeated in the query string (`?eventType=a&eventType=b`) rather than
  // comma-joined, matching the shape `backofficeApi`'s hand-built `toQueryString` sends to the
  // API. Sorted so two operators who pick the same set in a different order land on the same
  // RTK Query cache key — the key is built by serializing the args, and array order counts.
  // Capped on the way in as well as in the control: a hand-written or aged shared link can
  // carry more than the backend's @ArrayMaxSize allows, and an over-long array 400s the whole
  // feed rather than narrowing it.
  const selectedEventTypes = searchParams
    .getAll("eventType")
    .filter((value) => value !== "")
    .sort()
    .slice(0, MAX_EVENT_TYPE_FILTERS);
  const tenantId = searchParams.get("tenantId") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const onlyFailures = searchParams.get("failures") === "1";
  const urlQuery = searchParams.get("q") ?? "";

  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] =
    useState<BackOfficeBillingEventListItem | null>(null);
  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchDraft, SEARCH_DEBOUNCE_MS);

  // `q` moved in the URL without this input causing it — a sidebar link, browser Back, or a
  // shared link opened in place. Adopt it. Without this the box keeps a value the URL no
  // longer carries and the effect below writes it straight back, so clicking a nav item while
  // a search is active silently re-applies a search the operator did not ask for and
  // `router.replace` overwrites the history entry the link just pushed.
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    // Guarded so the round trip from our own write does not clobber an in-progress edit (or
    // strip whitespace the operator is still typing around).
    if (urlQuery !== searchDraft.trim()) setSearchDraft(urlQuery);
  }

  /**
   * Merges into the existing query string instead of rebuilding it: six filters have to
   * coexist here, and a rebuild would drop every one the caller did not happen to mention.
   *
   * An array value replaces the whole repeated key — `[]` therefore clears it, which is what
   * "no event types selected" has to mean.
   */
  const replaceParams = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key);
          continue;
        }
        if (Array.isArray(value)) {
          params.delete(key);
          for (const item of value) {
            if (item !== "") params.append(key, item);
          }
          continue;
        }
        params.set(key, value);
      }
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  // The debounced value reaches the URL (and therefore the request) rather than every
  // keystroke; the guards keep the mount pass and the post-write pass from looping.
  useEffect(() => {
    // The debounce is still carrying an older draft — including the one it was holding when
    // the block above adopted a new URL value. Writing it now would undo that adoption.
    if (debouncedSearch !== searchDraft) return;
    const next = debouncedSearch.trim();
    if (next === urlQuery) return;
    replaceParams({ q: next || null });
  }, [debouncedSearch, searchDraft, urlQuery, replaceParams]);

  // Reset to the first page whenever any filter changes, using the "adjust state during
  // render" pattern instead of an effect.
  const filterKey = `${selectedEventTypes.join(" ")}|${tenantId}|${from}|${to}|${onlyFailures}|${urlQuery}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  /**
   * Every non-search control writes `q` explicitly alongside its own value.
   *
   * This write and any pending debounced one are both built from the same `searchParams`
   * snapshot, so whichever lands second wins outright. Carrying `q` here means a filter picked
   * mid-typing keeps the typed text instead of racing it.
   */
  const withSearch = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      replaceParams({ ...updates, q: searchDraft.trim() || null });
    },
    [replaceParams, searchDraft],
  );

  const handleEventTypesChange = (next: string[]) => {
    withSearch({ eventType: [...next].sort() });
  };
  const handleFilterOrganization = (nextTenantId: string) => {
    withSearch({ tenantId: nextTenantId || null });
  };
  const handleClearTenant = () => {
    withSearch({ tenantId: null });
  };
  const handleFromChange = (next: string) => {
    withSearch({ from: next || null });
  };
  const handleToChange = (next: string) => {
    withSearch({ to: next || null });
  };
  const handleOnlyFailuresChange = (next: boolean) => {
    withSearch({ failures: next ? "1" : null });
  };
  const handleClearFilters = () => {
    setSearchDraft("");
    replaceParams({
      eventType: [],
      tenantId: null,
      from: null,
      to: null,
      failures: null,
      q: null,
    });
  };

  // ---- Queries -------------------------------------------------------------------------
  const listParams: BackOfficeEventListParams = {
    page,
    limit: PAGE_SIZE,
    // Newest first. Direction only — the backend fixes the sort field for this feed, so there
    // is nothing to name.
    sortOrder: "desc",
    // A cleared filter must reach `toQueryString` as `undefined`, never as `""` or `[]`: the
    // backend validates these as formats rather than as optionals, so `?tenantId=` fails
    // `@IsUUID` and 400s the whole request instead of widening it.
    eventType: selectedEventTypes.length > 0 ? selectedEventTypes : undefined,
    tenantId: tenantId || undefined,
    from: from || undefined,
    to: to || undefined,
    // Only sent when on. `onlyFailures=false` is a filter the operator did not ask for
    // appearing in every shared URL for no benefit.
    onlyFailures: onlyFailures ? true : undefined,
    q: urlQuery || undefined,
  };

  const listQuery = useGetBackOfficeEventsQuery(listParams, {
    refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
  });
  const summaryQuery = useGetBackOfficeEventSummaryQuery(undefined, {
    refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
  });
  const eventTypesQuery = useGetBackOfficeEventTypesQuery(undefined, {
    refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
  });

  // `meta` and `rows` are always read off the same payload. RTK Query keeps serving the
  // previous args' `data` while a request for new args is in flight — `isLoading` is false in
  // that window because it requires `!hasData` — so anything derived from the local `page` or
  // from the current filters would describe rows that are not on screen.
  const meta = listQuery.data?.meta;
  const rows = listQuery.data?.data ?? [];

  // A page left beyond the end of a narrowed result set has no pager to click back with
  // (`Pagination` renders nothing at one page), so clamp it. `totalPages` is 0 on an empty
  // result and page 0 is a 400, hence the `>= 1` guard. Safe against a retained `meta`: every
  // filter change resets `page` to 1 through `filterKey` above, so a stale `totalPages` can
  // only ever be compared against a page reached under those same filters.
  if (meta && meta.totalPages >= 1 && page > meta.totalPages) {
    setPage(meta.totalPages);
  }

  const total = meta?.total ?? 0;
  const rangeStart =
    meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + rows.length - 1;

  const isRefreshing = listQuery.isFetching && !listQuery.isLoading;

  /**
   * Hold the skeletons over the whole window in which `rows` cannot be trusted to describe
   * the current filters. During a filter change `rows`/`meta` are still the PREVIOUS filters'
   * payload; without this, clearing a zero-result filter renders "No events match these
   * filters" — or worse, "Showing 0–0 of 0 events" — over a feed that is full, for the length
   * of the round trip.
   */
  const showSkeleton = listQuery.isLoading || (listQuery.isFetching && rows.length === 0);

  const hasActiveFilters =
    selectedEventTypes.length > 0 ||
    tenantId !== "" ||
    from !== "" ||
    to !== "" ||
    onlyFailures ||
    urlQuery !== "";

  /**
   * The workspace name for the applied `tenantId`, matched **by id** against whatever rows are
   * currently held. Matching by id means the label is correct for that organization even when
   * the rows themselves are a retained payload from different filters; `null` (and the chip
   * falls back to the raw id) when no held row carries it.
   */
  const tenantLabel =
    tenantId === ""
      ? null
      : (rows.find((row) => row.tenantId === tenantId)?.workspaceName || null);

  const handleRefresh = () => {
    void listQuery.refetch();
    void summaryQuery.refetch();
    void eventTypesQuery.refetch();
  };

  const anyFetching =
    listQuery.isFetching || summaryQuery.isFetching || eventTypesQuery.isFetching;

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Billing events</h1>
          <p className="mt-1 text-sm text-gray-500">
            Every Stripe event the platform has recorded, newest first — the
            screen for answering &ldquo;is billing sync healthy?&rdquo;.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={anyFetching}
          className="h-10 px-3.5 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`w-4 h-4 ${anyFetching ? "animate-spin" : ""}`}
          />
          {anyFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {/*
        An explicit acceptance criterion, and static text on purpose — it is a statement about
        what the pipeline records, not about the current query. A webhook Stripe delivered but
        that could not be matched to an organization is processed and never lands here (the
        documented EPIC-04 gap), so a quiet feed must not be read as "no webhooks arriving".
      */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
        <Info
          aria-hidden="true"
          className="w-4 h-4 text-blue-600 shrink-0 mt-0.5"
        />
        <p className="text-sm text-blue-900">
          This feed covers <strong>tenant-resolved events only</strong>. A Stripe
          webhook that could not be matched to an organization is still processed
          but is not recorded here, so an empty or quiet feed is not evidence that
          no webhooks are arriving. Check the Stripe dashboard&apos;s webhook
          delivery log for that question.
        </p>
      </div>

      <EventHealthStrip
        summary={summaryQuery.data}
        isLoading={summaryQuery.isLoading}
        isFetching={summaryQuery.isFetching}
        isError={summaryQuery.isError}
        onRetry={() => {
          void summaryQuery.refetch();
        }}
      />

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <EventFiltersBar
          searchDraft={searchDraft}
          onSearchDraftChange={setSearchDraft}
          eventTypeOptions={eventTypesQuery.data ?? []}
          isEventTypesLoading={eventTypesQuery.isLoading}
          isEventTypesError={eventTypesQuery.isError}
          selectedEventTypes={selectedEventTypes}
          onEventTypesChange={handleEventTypesChange}
          tenantId={tenantId}
          tenantLabel={tenantLabel}
          onClearTenant={handleClearTenant}
          from={from}
          to={to}
          onFromChange={handleFromChange}
          onToChange={handleToChange}
          onlyFailures={onlyFailures}
          onOnlyFailuresChange={handleOnlyFailuresChange}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        {listQuery.isError ? (
          <QueryErrorState
            title="Could not load the event feed."
            description="The request failed — this is not an empty feed. Retry, or check that the back-office API is reachable."
            onRetry={() => {
              void listQuery.refetch();
            }}
          />
        ) : (
          <>
            <div
              // Dimmed rather than blanked while a request is in flight: the rows below are
              // the previous args' rows until the new payload lands.
              aria-busy={listQuery.isFetching}
              className={
                isRefreshing ? "opacity-60 transition-opacity" : undefined
              }
            >
              <EventsTable
                rows={rows}
                showSkeleton={showSkeleton}
                hasActiveFilters={hasActiveFilters}
                selectedEventId={selectedEvent?.id ?? null}
                onSelect={setSelectedEvent}
                onFilterOrganization={handleFilterOrganization}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
              {/* Suppressed until a payload has landed, and again whenever the rows above are
                  skeletons: `total` falls back to 0, and a retained zero-result payload
                  counted under newly-picked filters both render "Showing 0–0 of 0 events" as
                  a fact about a platform that may have thousands. */}
              {meta && !showSkeleton ? (
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-medium text-gray-700">{rangeStart}</span>
                  –<span className="font-medium text-gray-700">{rangeEnd}</span>{" "}
                  of <span className="font-medium text-gray-700">{total}</span>{" "}
                  {total === 1 ? "event" : "events"}
                </p>
              ) : (
                <span />
              )}
              {/* The local `page` — the page the operator asked for — not `meta.page`, which
                  lags a request behind and would make Next/Previous compute from the page they
                  had just left. */}
              <Pagination
                page={page}
                totalPages={meta?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>

      <EventDetailDrawer
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onFilterOrganization={handleFilterOrganization}
      />
    </div>
  );
};

export default BillingEventsPageContent;
