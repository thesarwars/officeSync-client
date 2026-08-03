"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import {
  useGetBackOfficeSubscriptionsQuery,
  useGetBackOfficeSubscriptionSummaryQuery,
} from "@/lib/api/backofficeApi";
import type {
  BackOfficeSubscriptionFilters,
  BackOfficeSubscriptionStatus,
} from "@/lib/api/backofficeApi";
import FilterDropdown, {
  type FilterOption,
  type FilterSelection,
} from "../shared/FilterDropdown";
import {
  SUBSCRIPTION_STATUS_VALUES,
  isSubscriptionStatus,
  subscriptionStatusLabel,
} from "../shared/SubscriptionStatusPill";
import { planFilterOptions } from "../shared/planFilterOptions";
import { BACK_OFFICE_STALE_SECONDS } from "../shared/queryFreshness";
import QueryErrorState from "../shared/QueryErrorState";
import Pagination from "../users/Pagination";
import SubscriptionsSummary from "./SubscriptionsSummary";
import SubscriptionsTable from "./SubscriptionsTable";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

type SubscriptionStatusFilter = "all" | BackOfficeSubscriptionStatus;

const STATUS_OPTIONS: readonly FilterOption<SubscriptionStatusFilter>[] = [
  { value: "all", label: "All" },
  ...SUBSCRIPTION_STATUS_VALUES.map((status) => ({
    value: status,
    label: subscriptionStatusLabel(status),
  })),
];

const SubscriptionsPageContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the source of truth for every filter, so an operator can share the exact view
  // they are looking at and a refresh reproduces it. Same contract as `UsersPageContent`.
  const statusParam = searchParams.get("status");
  const status: SubscriptionStatusFilter =
    statusParam !== null && isSubscriptionStatus(statusParam)
      ? statusParam
      : "all";
  const planCode = searchParams.get("planCode");
  const urlQuery = searchParams.get("q") ?? "";

  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchDraft, SEARCH_DEBOUNCE_MS);

  // `q` moved in the URL without this input causing it — a sidebar sub-item, browser Back, or
  // a shared link opened in place. Adopt it. Without this the box keeps a value the URL no
  // longer carries and the effect below writes it straight back, so clicking a nav item while
  // a search is active silently re-applies a search the operator did not ask for and
  // `router.replace` overwrites the history entry the link just pushed.
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    // Guarded so the round trip from our own write does not clobber an in-progress edit
    // (or strip whitespace the operator is still typing around).
    if (urlQuery !== searchDraft.trim()) setSearchDraft(urlQuery);
  }

  // Merges into the existing query string instead of rebuilding it from scratch: status and
  // search have to coexist, and a rebuild would drop `q` the moment a status was picked while
  // the search box still showed the text it had silently stopped applying.
  const replaceParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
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

  // Reset to the first page whenever the filters change, using the "adjust state during
  // render" pattern instead of an effect.
  const filterKey = `${status}|${planCode ?? ""}|${urlQuery}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const handleFilterChange = (
    next: FilterSelection<SubscriptionStatusFilter>,
  ) => {
    replaceParams({
      planCode: next.planCode,
      // A plan selection overrides the status filter, matching the control's own behaviour.
      status:
        next.planCode !== null || next.status === "all" ? null : next.status,
      // Carried explicitly rather than left to the debounce: this write and the pending one
      // are both built from the same `searchParams` snapshot, so whichever lands second wins
      // outright. Writing `q` here means a filter picked mid-typing keeps the typed text
      // instead of racing it.
      q: searchDraft.trim() || null,
    });
  };

  // Only the narrowing params: the summary counters are computed over the filtered
  // population, and `BackOfficeSubscriptionFilters` deliberately has no page/limit — sending
  // them would suggest the numbers describe one page rather than the whole selection.
  const filters: BackOfficeSubscriptionFilters = {
    // A plan and a status are never sent together. The control labels itself from `planCode`
    // alone and un-checks every status row while one is set, so a hand-written
    // `?status=free&planCode=pro` would otherwise filter by both while the toolbar claimed
    // only "Pro".
    status: planCode !== null || status === "all" ? undefined : status,
    planCode: planCode ?? undefined,
    q: urlQuery || undefined,
  };

  const listQuery = useGetBackOfficeSubscriptionsQuery(
    {
      ...filters,
      page,
      limit: PAGE_SIZE,
      // No `sortBy`: this table has no sortable headers, and the backend silently falls back
      // to `createdAt` for any value outside `BackOfficeSubscriptionSortField`, so sending a
      // speculative one would render a table that looks sorted and is not.
    },
    { refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS },
  );
  const summaryQuery = useGetBackOfficeSubscriptionSummaryQuery(filters, {
    refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
  });
  // A second, deliberately unfiltered read for the plan menu — see `planFilterOptions`. When
  // no filter is active both hooks serialize to the same cache key and RTK Query issues one
  // request, so this costs nothing in the default view.
  const planCatalogueQuery = useGetBackOfficeSubscriptionSummaryQuery({});

  const meta = listQuery.data?.meta;
  const rows = listQuery.data?.data ?? [];

  // A page left beyond the end of a narrowed result set has no pager to click back with
  // (`Pagination` renders nothing at one page), so clamp it. `totalPages` is 0 on an empty
  // result and page 0 is a 400, hence the `>= 1` guard.
  //
  // `meta` here can describe the *previous* args: RTK Query retains `data` across an arg
  // change, so during a refetch this is the last payload, not `undefined`. That is safe for
  // the clamp — every path that changes the filters resets `page` to 1 through `filterKey`
  // above, so a stale `totalPages` can only ever be compared against a page number the
  // operator reached under those same filters.
  if (meta && meta.totalPages >= 1 && page > meta.totalPages) {
    setPage(meta.totalPages);
  }

  // Every figure in the footer comes off the same `meta` object as `rows`, so the sentence
  // always describes the rows actually on screen. Mixing the local `page` in here produced
  // "Showing 31–40 of 35" the moment a page request was in flight — a range past the total,
  // printed over the previous page's rows.
  const total = meta?.total ?? 0;
  const rangeStart =
    meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + rows.length - 1;

  const isRefreshing = listQuery.isFetching && !listQuery.isLoading;

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Subscriptions</h1>
        <p className="mt-1 text-sm text-gray-500">
          Every organization on the platform, with its plan and subscription
          health.
        </p>
      </div>

      <SubscriptionsSummary
        summary={summaryQuery.data}
        isLoading={summaryQuery.isLoading}
        isFetching={summaryQuery.isFetching}
        isError={summaryQuery.isError}
        onRetry={() => {
          summaryQuery.refetch();
        }}
      />

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100">
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            />
            <input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              aria-label="Search organizations"
              placeholder="Search workspace, payer email or Stripe id"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
            />
          </div>
          <FilterDropdown
            allValue="all"
            statusOptions={STATUS_OPTIONS}
            planOptions={planFilterOptions(planCatalogueQuery.data)}
            isPlanOptionsLoading={planCatalogueQuery.isLoading}
            planOptionsError={planCatalogueQuery.isError}
            selection={{ status, planCode }}
            onChange={handleFilterChange}
          />
        </div>

        {listQuery.isError ? (
          <QueryErrorState
            title="Could not load organizations."
            description="The request failed — this is not an empty result. Retry, or check that the back-office API is reachable."
            onRetry={() => {
              listQuery.refetch();
            }}
          />
        ) : (
          <>
            <div
              aria-busy={listQuery.isFetching}
              className={
                isRefreshing ? "opacity-60 transition-opacity" : undefined
              }
            >
              <SubscriptionsTable rows={rows} isLoading={listQuery.isLoading} />
            </div>

            {/* Footer — counts come from `meta`, never from `rows.length`. */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
              {/* Suppressed until a payload has landed: `total` falls back to 0, and
                  "Showing 0–0 of 0 organizations" under a skeleton table states as fact
                  that the platform has no organizations. */}
              {meta ? (
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-medium text-gray-700">{rangeStart}</span>
                  –<span className="font-medium text-gray-700">{rangeEnd}</span>{" "}
                  of <span className="font-medium text-gray-700">{total}</span>{" "}
                  organizations
                </p>
              ) : (
                <span />
              )}
              {/* The local `page` — the page the operator asked for — not `meta.page`, which
                  lags a request behind and made Next/Previous compute from the page they had
                  just left. */}
              <Pagination
                page={page}
                totalPages={meta?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SubscriptionsPageContent;
