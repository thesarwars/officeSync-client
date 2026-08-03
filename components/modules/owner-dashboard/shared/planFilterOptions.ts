import type { BackOfficeSubscriptionSummary } from "@/lib/api/backofficeApi";
import type { FilterOption } from "./FilterDropdown";

/**
 * Plan choices for the filter popover, read off the summary's `byPlan`.
 *
 * The caller must pass an **unfiltered** summary. `byPlan` is computed over the filtered
 * population, so a summary fetched with `planCode=pro` reports only `pro` — feeding that back
 * into the control would collapse the menu to the plan already selected and leave the operator
 * unable to switch without clearing first.
 *
 * There is no back-office plan catalogue route to read instead: `GET /billing/plans` belongs
 * to the customer API, whose base query carries the tenant's `accessToken`, not the staff one.
 */
export const planFilterOptions = (
  summary: BackOfficeSubscriptionSummary | undefined,
): FilterOption[] =>
  (summary?.byPlan ?? []).map((plan) => ({
    value: plan.planCode,
    label: plan.planName,
  }));
