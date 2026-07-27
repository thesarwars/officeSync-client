/**
 * Shared list sorting and status filtering.
 *
 * Extracted from the projects and tasks list/grid/gantt pages, which each
 * carried a byte-identical copy of the sort map. The fallback is a parameter
 * because the two families genuinely differ — projects fall back to newest
 * first, tasks fall back to no sort at all — and collapsing that difference
 * would change which rows the API returns.
 */

/** API-facing sort parameters produced from a UI sort label. */
export interface ApiSort {
  sortBy?: string;
  sortOrder?: string;
}

/** Fallback for the projects list/grid/gantt pages. */
export const PROJECT_SORT_DEFAULT: ApiSort = Object.freeze({ sortBy: "createdAt", sortOrder: "desc" });

/** Fallback for the tasks list/grid/gantt pages — deliberately unsorted. */
export const TASK_SORT_DEFAULT: ApiSort = Object.freeze({ sortBy: undefined, sortOrder: undefined });

/**
 * Frozen because every page now shares these objects by reference, where each
 * previously built its own literal.
 */
const SORT_MAPPING: Readonly<Record<string, ApiSort>> = Object.freeze({
  "New to Old": Object.freeze({ sortBy: "createdAt", sortOrder: "desc" }),
  "Old to New": Object.freeze({ sortBy: "createdAt", sortOrder: "asc" }),
  "Name (A-Z)": Object.freeze({ sortBy: "name", sortOrder: "asc" }),
  "Name (Z-A)": Object.freeze({ sortBy: "name", sortOrder: "desc" }),
});

/**
 * Maps a UI sort label (e.g. "New to Old") to the API's sortBy/sortOrder params.
 * Falls back to `defaultSort` when the label isn't recognised.
 */
export function mapSortToApi(sortBy: string, defaultSort: ApiSort): ApiSort {
  return SORT_MAPPING[sortBy] || defaultSort;
}

/**
 * Narrows a status to the only field this module reads, without widening to
 * `any` and without depending on any one page's status type.
 */
type NamedStatus = { name?: string };

/**
 * Filters statuses down to the one matching `statusFilter` by name, or returns
 * them all when the filter is "All".
 *
 * Accepts `undefined` because the call sites it replaced guarded with
 * `statuses?.filter(...)`. Returning `[]` rather than `undefined` keeps the
 * non-nullable props of the consuming tables honest; in practice both contexts
 * initialise statuses to `[]`, so neither branch is reachable today.
 */
export function filterStatusesByName<T>(statuses: T[] | undefined, statusFilter: string): T[] {
  if (!statuses) return [];
  if (statusFilter === "All") return statuses;

  return statuses.filter((status) => (status as NamedStatus | undefined)?.name === statusFilter);
}
