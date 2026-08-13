/** Whether a user is on a free plan or a paid plan. */
export type UserStatus = "free" | "paid";

/** The status filter applied on the Users page / sidebar. */
export type UserStatusFilter = "all" | UserStatus;

/**
 * Back-office API types (EPIC-06), re-exported so a component has one import site for all
 * of them.
 *
 * The fixture types that used to sit above these — `OwnerUser`, `RevenuePoint`,
 * `RevenueStat`, `PlanRevenue`, `RevenueTransaction`, and a re-exported customer `Plan` —
 * are gone along with the mock dashboard and `data/mock*.ts` they typed. Every back-office
 * screen now reads a real endpoint, so there is nothing left for them to describe.
 *
 * These mirror routes that are shipped and verified against the backend DTOs in
 * `back-office/billing/dto/billing-responses.dto.ts` and
 * `back-office/plans/dto/plan.dto.ts`.
 */
export type {
  BackOfficeSubscriptionStatus,
  BackOfficeTenantStatus,
  BackOfficePlanInterval,
  BackOfficeEventSeverity,
  BackOfficePaginationMeta,
  BackOfficeSubscriptionRow,
  BackOfficeSubscriptionListResponse,
  BackOfficeSubscriptionFilters,
  BackOfficeSubscriptionListParams,
  BackOfficeSubscriptionSortField,
  BackOfficeSubscriptionStatusCount,
  BackOfficeSubscriptionPlanCount,
  BackOfficeCurrencyAmount,
  BackOfficeSubscriptionSummary,
  BackOfficeBillingEventListItem,
  BackOfficeEventListResponse,
  BackOfficeEventListParams,
  BackOfficeEventTypeCount,
  BackOfficeEventsSummary,
  BackOfficeBillingEventDetail,
  // STORY-030 — verified against the shipped DTOs when that story landed.
  BackOfficeOrganizationSummary,
  BackOfficeOrganizationPerson,
  BackOfficeOrganizationCustomer,
  BackOfficeOrganizationSubscription,
  BackOfficeOrganizationCurrencyPayments,
  BackOfficeOrganizationPayments,
  BackOfficeOrganizationDetail,
  BackOfficeOrganizationParams,
  BackOfficeOrganizationInvoicesParams,
  BackOfficeOrganizationInvoicesResponse,
  // STORY-031 — verified against the shipped mapper and service when that story landed.
  BackOfficeActivityKind,
  BackOfficeActivityPlanRef,
  BackOfficeActivityItem,
  BackOfficeActivityParams,
  BackOfficeActivityResponse,
  // Plan management — verified against back-office/plans/dto/plan.dto.ts.
  BackOfficePlanLimits,
  BackOfficePlan,
  BackOfficeCreatePlanRequest,
  BackOfficeUpdatePlanRequest,
} from "@/lib/api/backofficeApi";
