"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import {
  useGetBackOfficeSubscriptionsQuery,
  useGetBackOfficeSubscriptionSummaryQuery,
} from "@/lib/api/backofficeApi";
import type { BackOfficeSubscriptionFilters } from "@/lib/api/backofficeApi";
import { UserStatusFilter } from "../types";
import FilterDropdown, {
  type FilterOption,
  type FilterSelection,
} from "../shared/FilterDropdown";
import { planFilterOptions } from "../shared/planFilterOptions";
import { BACK_OFFICE_STALE_SECONDS } from "../shared/queryFreshness";
import QueryErrorState from "../shared/QueryErrorState";
import UsersTable from "./UsersTable";
import Pagination from "./Pagination";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 300;

const STATUS_OPTIONS: readonly FilterOption<UserStatusFilter>[] = [
  { value: "all", label: "All" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];

const isUserStatusFilter = (value: string): value is UserStatusFilter =>
  STATUS_OPTIONS.some((option) => option.value === value);

const UsersPageContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the source of truth for the active filter so the sidebar
  // sub-items and the dropdown stay in sync.
  const statusParam = searchParams.get("status");
  const status: UserStatusFilter =
    statusParam !== null && isUserStatusFilter(statusParam)
      ? statusParam
      : "all";
  // `planCode`, not the old `planId`: the fixture plan ids this filter used to carry do not
  // exist in the real catalogue, so a stale `?planId=growth` link would have filtered the
  // live list down to nothing.
  const planCode = searchParams.get("planCode");
  const urlQuery = searchParams.get("q") ?? "";

  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchDraft, SEARCH_DEBOUNCE_MS);

  // `q` moved in the URL without this input causing it — an `OwnerNav` sub-item, browser
  // Back, or a shared link opened in place. Adopt it. The sub-items link to
  // `/backOffice/users?status=…` with no `q`, and this page is not remounted for a
  // query-only navigation, so without this the box keeps its old text, the effect below
  // writes it straight back, and picking "Free" silently returns "Free matching acme" —
  // with `router.replace` overwriting the history entry the link just pushed.
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    // Guarded so the round trip from our own write does not clobber an in-progress edit.
    if (urlQuery !== searchDraft.trim()) setSearchDraft(urlQuery);
  }

  // Merges into the existing query string rather than rebuilding it: search and the sidebar
  // status filter have to coexist, and a rebuild would drop `q` the moment a status was
  // picked while the box still showed the text it had stopped applying.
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

  // Only the debounced value reaches the URL, and therefore the request — one request per
  // burst of typing rather than one per keystroke.
  useEffect(() => {
    // The debounce is still carrying an older draft — including the one it held when the
    // block above adopted a new URL value. Writing it now would undo that adoption.
    if (debouncedSearch !== searchDraft) return;
    const next = debouncedSearch.trim();
    if (next === urlQuery) return;
    replaceParams({ q: next || null });
  }, [debouncedSearch, searchDraft, urlQuery, replaceParams]);

  // Reset to the first page whenever the filter or search changes. This uses
  // the "adjust state during render" pattern instead of an effect.
  const filterKey = `${status}|${planCode ?? ""}|${urlQuery}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const handleFilterChange = (next: FilterSelection<UserStatusFilter>) => {
    replaceParams({
      planCode: next.planCode,
      status:
        next.planCode !== null || next.status === "all" ? null : next.status,
      // Carried explicitly rather than left to the debounce: this write and the pending one
      // are both built from the same `searchParams` snapshot, so whichever lands second wins
      // outright. Writing `q` here means a filter picked mid-typing keeps the typed text.
      q: searchDraft.trim() || null,
    });
  };

  /*
   * Mapping the sidebar's three sub-filters onto the API's single-valued `status` param:
   *
   *   free → status=none            — one value, expressible, filtered server-side.
   *   all  → no status              — expressible.
   *   paid → *every value but none* — NOT expressible. `status` takes one member of
   *          BackOfficeSubscriptionStatus, and "paid" is the complement of one value, not a
   *          value. There is no `statusIn`, and issuing five requests to union five statuses
   *          would break pagination anyway.
   *
   * So `paid` is filtered on the page that was actually loaded, and the footer says so
   * outright. The pager keeps counting the whole organization population — which is what it
   * is genuinely paging over — instead of reporting a `total` no filter produced, and the
   * true paid count comes from the summary's `byStatus`, not from `rows.length`.
   */
  // `&& planCode === null` for the same reason the request below drops `status` when a plan
  // is set: a plan selection overrides the status filter everywhere, so the banner, the
  // client-side row filter and the footer must not keep acting on a status the toolbar has
  // stopped displaying and the request has stopped sending.
  const isPaidView = status === "paid" && planCode === null;

  const filters: BackOfficeSubscriptionFilters = {
    // A plan and a status are never sent together — the control labels itself from
    // `planCode` alone and un-checks every status row while one is set, so a hand-written
    // `?status=free&planCode=pro` would otherwise filter by both while the toolbar said "Pro".
    status: status === "free" && planCode === null ? "none" : undefined,
    planCode: planCode ?? undefined,
    q: urlQuery || undefined,
  };

  const listQuery = useGetBackOfficeSubscriptionsQuery(
    { ...filters, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS },
  );

  // Only the Paid view needs it, and only for an honest headline count.
  const paidSummaryQuery = useGetBackOfficeSubscriptionSummaryQuery(
    { planCode: planCode ?? undefined, q: urlQuery || undefined },
    {
      skip: !isPaidView,
      refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
    },
  );
  // Unfiltered on purpose — see `planFilterOptions`. Serializes to the same cache key as the
  // query above whenever no plan/search filter is set, so the two share one request.
  const planCatalogueQuery = useGetBackOfficeSubscriptionSummaryQuery({});

  const meta = listQuery.data?.meta;
  const rows = listQuery.data?.data ?? [];
  const visibleRows = isPaidView
    ? rows.filter((row) => row.subscriptionStatus !== "none")
    : rows;

  // Clamp a page left past the end of a narrowed result set — `Pagination` renders nothing at
  // a single page, so there would be no control to click back with. `totalPages` is 0 on an
  // empty result and page 0 is a 400, hence the `>= 1` guard.
  //
  // `meta` here can describe the *previous* args: RTK Query retains `data` across an arg
  // change, so during a refetch this is the last payload, not `undefined`. Safe for the
  // clamp — every path that changes the filters resets `page` to 1 through `filterKey`, so a
  // stale `totalPages` is only ever compared against a page reached under those same filters.
  if (meta && meta.totalPages >= 1 && page > meta.totalPages) {
    setPage(meta.totalPages);
  }

  // "P paid of T in total" quotes two independently-resolving queries against each other, so
  // it is only rendered once BOTH have settled on the current filters. Narrowing from 250
  // organizations (200 paid) to 10 (8 paid), whichever lands first is quoted against the
  // other's previous population: if the list wins, the footer reads "200 paid of 10 in
  // total". A sentence that cannot be true is worse than a sentence that is briefly absent.
  const countsAgree = !listQuery.isFetching && !paidSummaryQuery.isFetching;
  const paidSummary = paidSummaryQuery.data;
  const paidTotal =
    paidSummary && countsAgree
      ? paidSummary.totalOrganizations -
        (paidSummary.byStatus.find((entry) => entry.status === "none")?.count ??
          0)
      : null;

  // Every figure in the footer comes off the same `meta` object as `rows`, so the sentence
  // always describes the rows actually on screen. Mixing the local `page` in here produced
  // "Showing 25–32 of 29" the moment a page request was in flight.
  const total = meta?.total ?? 0;
  const rangeStart =
    meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + rows.length - 1;

  const isRefreshing = listQuery.isFetching && !listQuery.isLoading;

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Users</h1>
        <p className="mt-1 text-sm text-gray-500">
          The payer on every organization across the platform.
        </p>
      </div>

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
              aria-label="Search users"
              placeholder="Search by workspace or payer email"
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

        {isPaidView && !listQuery.isError && (
          <p className="px-4 py-2.5 border-b border-gray-100 bg-amber-50 text-xs text-amber-700">
            “Paid” here means every subscription status except Free —{" "}
            <strong>including canceled and suspended</strong>, which are not currently
            billing. The overview API filters one status at a time, so Free organizations are
            hidden from each loaded page while the page numbers keep counting all
            organizations; a page can therefore show fewer than {PAGE_SIZE} rows.
          </p>
        )}

        {listQuery.isError ? (
          <QueryErrorState
            title="Could not load users."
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
              <UsersTable
                rows={visibleRows}
                isLoading={listQuery.isLoading}
                emptyMessage={
                  isPaidView && rows.length > 0
                    ? "Every organization on this page is on the Free plan"
                    : "No organizations match these filters"
                }
              />
            </div>

            {/* Footer — counts come from `meta`, never from `rows.length`. Suppressed until
                a payload has landed: `total` falls back to 0, and "Showing 0–0 of 0
                organizations" under a skeleton table states as fact that the platform has
                no organizations. */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
              {!meta ? (
                <span />
              ) : isPaidView ? (
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-medium text-gray-700">
                    {visibleRows.length}
                  </span>{" "}
                  paid of{" "}
                  <span className="font-medium text-gray-700">
                    {rows.length}
                  </span>{" "}
                  organizations on this page
                  {paidTotal !== null ? (
                    <>
                      {" "}
                      ·{" "}
                      <span className="font-medium text-gray-700">
                        {paidTotal}
                      </span>{" "}
                      paid of{" "}
                      <span className="font-medium text-gray-700">{total}</span>{" "}
                      in total
                    </>
                  ) : (
                    // Never silently omitted: this platform-wide figure is the whole
                    // justification for filtering `paid` on the loaded page, so its absence
                    // has to read as a failure rather than as a shorter sentence.
                    paidSummaryQuery.isError && (
                      <span className="text-amber-700">
                        {" "}
                        · platform-wide paid count unavailable (the summary request failed)
                      </span>
                    )
                  )}
                </p>
              ) : (
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-medium text-gray-700">
                    {rangeStart}
                  </span>
                  –<span className="font-medium text-gray-700">{rangeEnd}</span>{" "}
                  of <span className="font-medium text-gray-700">{total}</span>{" "}
                  organizations
                </p>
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

export default UsersPageContent;
