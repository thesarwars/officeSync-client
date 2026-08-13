import { createApi } from "@reduxjs/toolkit/query/react";

import { backofficeBaseQuery } from "@/helpers/axios/backofficeBaseQuery";
import type { BackofficeRole } from "@/lib/slice/backofficeUserSlice";
import type {
  BillingCard,
  BillingInvoice,
  BillingInvoiceStatus,
  PlanLimits,
} from "@/lib/api/billingApi";

// Every response is wrapped by the backend's global TransformInterceptor. Endpoints
// below strip it with `unwrapEnvelope` so consumers never see it. Mirrors
// AuthenticateResponse in lib/api/authApi.ts.
interface BackofficeApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp?: string;
  path?: string;
}

// The envelope is guaranteed, not probable: TransformInterceptor is registered globally
// and runs over every JSON response the API emits, so there is nothing to sniff for.
// billingApi.ts's defensive `"data" in res` heuristic is deliberately NOT reused here —
// the paginated payloads below are themselves `{ data, meta }`, so a heuristic could not
// tell the envelope's `data` from the payload's own and would unwrap one level too far.
const unwrapEnvelope = <T>(res: BackofficeApiEnvelope<T>): T => res.data;

// Shared by the login/refresh response and GET /back-office/auth/me — see
// BackOfficeProfileDto in
// backend/src/modules/back-office/auth/dto/back-office-auth.dto.ts.
export interface BackofficeStaffProfile {
  id: string;
  email: string;
  fullName: string;
  role: BackofficeRole;
  permissions: string[];
}

// POST /back-office/auth/login and POST /back-office/auth/refresh response body
// (BackOfficeSessionResponseDto).
export interface BackofficeSessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  mustChangePassword: boolean;
  profile: BackofficeStaffProfile;
}

// GET /back-office/auth/me response body (BackOfficeMeResponseDto: BackOfficeProfileDto
// + mustChangePassword).
export interface BackofficeMeResponse extends BackofficeStaffProfile {
  mustChangePassword: boolean;
}

export interface BackofficeLoginRequest {
  email: string;
  password: string;
}

export interface BackofficeRefreshRequest {
  refreshToken: string;
}

export interface BackofficeChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// --------------------------------------------------------------------------------------
// Back-office billing (EPIC-06) — shared vocabulary
// --------------------------------------------------------------------------------------

// `subscription_status` plus the synthetic "none", which the backend uses for a tenant
// with no `subscriptions` row at all (SUBSCRIPTION_OVERVIEW_STATUS_VALUES, STORY-029).
export type BackOfficeSubscriptionStatus =
  | "trial"
  | "active"
  | "past_due"
  | "canceled"
  | "suspended"
  | "none";

// The `tenant_status` pg enum. Its "cancelled" is spelled British while
// BackOfficeSubscriptionStatus's "canceled" is American — that asymmetry exists in the
// database and must not be normalized here, or a filter value stops matching a column.
export type BackOfficeTenantStatus =
  | "onboarding"
  | "trial"
  | "active"
  | "cancelled"
  | "suspended";

export type BackOfficePlanInterval = "month" | "year";

export type BackOfficeEventSeverity = "info" | "warning" | "error";

// Matches common/dto/pagination.dto.ts#createPaginatedResponse.
export interface BackOfficePaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// The base query forwards only { url, method, data, params, headers, contentType,
// withCredentials, responseType } to axios — `paramsSerializer` is not among them, so
// axios's default array format wins and emits `eventType[]=a&eventType[]=b`. The
// backend's @Transform on ListEventsDto reads `eventType`, so the bracketed key would be
// dropped and the filter would silently do nothing. Building the query string here with
// URLSearchParams (which repeats the bare key) controls serialization without widening
// the shared base query's contract for one endpoint.
type BackOfficeQueryValue =
  | string
  | number
  | boolean
  | string[]
  | null
  | undefined;

const toQueryString = (
  params: Record<string, BackOfficeQueryValue>
): string => {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    // `null` and `""` are dropped alongside `undefined`, and an emptied array drops its
    // key entirely. A cleared filter control hands back `""` far more often than it hands
    // back `undefined`, and the backend validates these as formats, not as optionals:
    // `?from=` fails @IsDateString and `?tenantId=` fails @IsUUID, so forwarding an empty
    // string 400s the whole request instead of widening the query. This also keeps the
    // hand-built strings behaving like the axios-serialized ones on the sibling endpoints,
    // which drop null/undefined of their own accord.
    if (value === undefined || value === null || value === "") continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === "") continue;
        search.append(key, item);
      }
      continue;
    }

    search.append(key, String(value));
  }

  const query = search.toString();
  return query ? `?${query}` : "";
};

// --------------------------------------------------------------------------------------
// STORY-029 — cross-tenant subscription overview
// --------------------------------------------------------------------------------------

export interface BackOfficeSubscriptionRow {
  tenantId: string;
  workspaceName: string;
  tenantStatus: BackOfficeTenantStatus;
  planCode: string;
  planName: string;
  subscriptionStatus: BackOfficeSubscriptionStatus;
  interval: BackOfficePlanInterval | null;
  // Every timestamp in this file is typed `string`, not `Date`, even though the backend
  // DTOs declare `Date`: JSON serialization turns them into ISO strings on the wire and
  // nothing revives them client-side, so calling `.getTime()` on one would throw.
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** List price per month in cents — never invoiced revenue. 0 for Free. */
  normalizedMonthlyAmountCents: number;
  currency: string;
  hasLimitsOverride: boolean;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  memberCount: number;
  guestCount: number;
  payerEmail: string | null;
  payerName: string | null;
  createdAt: string;
}

export interface BackOfficeSubscriptionListResponse {
  data: BackOfficeSubscriptionRow[];
  meta: BackOfficePaginationMeta;
}

// The subset that narrows the population. `/subscriptions/summary` takes exactly these:
// the backend accepts the full DTO, but its counters are computed over the filtered
// population, so sending page/limit would suggest the numbers describe one page.
export interface BackOfficeSubscriptionFilters {
  status?: BackOfficeSubscriptionStatus;
  planCode?: string;
  q?: string;
  includeDeleted?: boolean;
}

/**
 * The only `sortBy` values the backend honours. `SubscriptionOverviewService`'s
 * `resolveSort` falls back to `createdAt` for anything outside this list **silently** —
 * HTTP 200, no error, no signal — so a column header wired to e.g. `planName` would render
 * a table that looks sorted and is not. A `string` here would have compiled fine; the union
 * makes that mistake a type error instead.
 */
export type BackOfficeSubscriptionSortField =
  | "createdAt"
  | "workspaceName"
  | "subscriptionStatus"
  | "currentPeriodEnd"
  | "normalizedMonthlyAmountCents"
  | "memberCount";

export interface BackOfficeSubscriptionListParams
  extends BackOfficeSubscriptionFilters {
  /** 1-based. The backend rejects `< 1` with a 400 rather than clamping. */
  page?: number;
  /** 1..100 — the backend's @Max(100) 400s anything larger rather than clamping. */
  limit?: number;
  sortBy?: BackOfficeSubscriptionSortField;
  sortOrder?: "asc" | "desc";
}

export interface BackOfficeSubscriptionStatusCount {
  status: BackOfficeSubscriptionStatus;
  count: number;
}

export interface BackOfficeSubscriptionPlanCount {
  planCode: string;
  planName: string;
  count: number;
}

// Money is reported per currency and never summed across currencies (EPIC-06) — there is
// no combined total to fall back on, so any UI total has to pick or show one currency.
export interface BackOfficeCurrencyAmount {
  currency: string;
  amountCents: number;
  organizations: number;
}

export interface BackOfficeSubscriptionSummary {
  totalOrganizations: number;
  byStatus: BackOfficeSubscriptionStatusCount[];
  byPlan: BackOfficeSubscriptionPlanCount[];
  normalizedMonthlyByCurrency: BackOfficeCurrencyAmount[];
  payingOrganizations: number;
  atRiskOrganizations: number;
  cancelingAtPeriodEnd: number;
}

// --------------------------------------------------------------------------------------
// STORY-032 — platform billing-event monitor
// --------------------------------------------------------------------------------------

export interface BackOfficeBillingEventListItem {
  id: string;
  occurredAt: string;
  eventType: string;
  stripeEventId: string | null;
  tenantId: string | null;
  workspaceName: string | null;
  /** The event's tenant was soft-deleted; history outlives the workspace. */
  tenantDeleted: boolean;
  summary: string;
  severity: BackOfficeEventSeverity;
  amountCents: number | null;
  currency: string | null;
}

export interface BackOfficeEventListResponse {
  data: BackOfficeBillingEventListItem[];
  meta: BackOfficePaginationMeta;
}

export interface BackOfficeEventListParams {
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
  eventType?: string[];
  tenantId?: string;
  from?: string;
  to?: string;
  onlyFailures?: boolean;
  q?: string;
}

export interface BackOfficeEventTypeCount {
  eventType: string;
  count: number;
}

export interface BackOfficeEventsSummary {
  failuresLast24h: number;
  failuresLast7d: number;
  lastEventAt: string | null;
  totalEvents: number;
}

// Not `extends BackOfficeBillingEventListItem`: BillingEventDetailDto omits `amountCents`
// and `currency`, so inheriting the list item would declare two fields the detail route
// never sends.
export interface BackOfficeBillingEventDetail {
  id: string;
  occurredAt: string;
  eventType: string;
  stripeEventId: string | null;
  tenantId: string | null;
  workspaceName: string | null;
  tenantDeleted: boolean;
  summary: string;
  severity: BackOfficeEventSeverity;
  /**
   * `unknown`, never `any` or `Record<string, any>`: this is a redacted, allow-listed
   * projection whose keys depend on the Stripe event type, and the size-cap path adds a
   * `_truncatedKeys: string[]` entry that no fixed shape would describe. Consumers must
   * narrow it before reading anything off it.
   */
  payload: unknown;
  payloadUnparseable: boolean;
  payloadTruncated: boolean;
}

/* --------------------------------------------------------------------------------------
 * STORY-030 — organization billing detail + invoice history. SHIPPED and verified.
 *
 * These began as a transcription of STORY-030's acceptance criteria, written before the
 * routes existed. STORY-030 has since landed and every interface below was diffed
 * field-by-field against the real response DTOs in
 * `backend/src/modules/back-office/billing/organization-billing.service.ts` and
 * `dto/organization-responses.dto.ts` — names, nullability and nesting all match, including
 * the two readings the prose had left open: `payerMissing` and `cardUnavailable` are
 * top-level siblings of `payer`/`card`, and `customer` is a non-null object with nullable
 * members.
 * ------------------------------------------------------------------------------------ */

export interface BackOfficeOrganizationSummary {
  id: string;
  name: string;
  companyType: string | null;
  teamSize: string | null;
  status: BackOfficeTenantStatus;
  onboarded: boolean;
  onboardedAt: string | null;
  createdAt: string;
  deletedAt: string | null;
  memberCount: number;
  guestCount: number;
  projectCount: number;
}

// The workspace owner (payer) and the admin members who could also act on billing.
export interface BackOfficeOrganizationPerson {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  lastSeenAt: string | null;
  isMicrosoftAccount: boolean;
}

export interface BackOfficeOrganizationCustomer {
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripeDashboardUrl: string | null;
}

export interface BackOfficeOrganizationSubscription {
  planCode: string;
  planName: string;
  status: BackOfficeSubscriptionStatus;
  interval: BackOfficePlanInterval | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasLimitsOverride: boolean;
  effectiveLimits: PlanLimits;
}

export interface BackOfficeOrganizationCurrencyPayments {
  currency: string;
  lifetimeCollectedCents: number;
  outstandingCents: number;
  invoiceCount: number;
  paidCount: number;
  openCount: number;
  failedCount: number;
  voidCount: number;
}

export interface BackOfficeOrganizationPayments {
  byCurrency: BackOfficeOrganizationCurrencyPayments[];
  lastPaymentAt: string | null;
  lastInvoiceStatus: BillingInvoiceStatus | null;
  nextRenewalAt: string | null;
  hasEverPaid: boolean;
}

export interface BackOfficeOrganizationDetail {
  organization: BackOfficeOrganizationSummary;
  payer: BackOfficeOrganizationPerson | null;
  /** True when the workspace has no owner row — `payer` is null and the read still 200s. */
  payerMissing: boolean;
  billingContacts: BackOfficeOrganizationPerson[];
  customer: BackOfficeOrganizationCustomer;
  subscription: BackOfficeOrganizationSubscription;
  payments: BackOfficeOrganizationPayments;
  card: BillingCard | null;
  /** The live Stripe read could not be performed; `card` is null for that reason alone. */
  cardUnavailable: boolean;
}

export interface BackOfficeOrganizationParams {
  tenantId: string;
  includeDeleted?: boolean;
}

export interface BackOfficeOrganizationInvoicesParams {
  tenantId: string;
  page?: number;
  limit?: number;
  status?: BillingInvoiceStatus;
  /**
   * Required to reach a soft-deleted organization's invoices — without it this route 404s on
   * the same terms the detail route does. It has to be here as well as on
   * `BackOfficeOrganizationParams`: a deleted organization's detail page and its invoices tab
   * are the same screen, and the tab would otherwise 404 under a detail panel that rendered.
   */
  includeDeleted?: boolean;
  /**
   * Direction only. The backend fixes the sort to `created_at, id` and deliberately ignores
   * `sortBy`, so there is no field to name here.
   */
  sortOrder?: "asc" | "desc";
}

export interface BackOfficeOrganizationInvoicesResponse {
  data: BillingInvoice[];
  meta: BackOfficePaginationMeta;
}

/* --------------------------------------------------------------------------------------
 * STORY-031 — subscription activity timeline. SHIPPED and verified.
 *
 * Every route this file declares is now served. These types began as a transcription of
 * STORY-031's acceptance criteria and were reconciled against the shipped
 * `activity-mapper.ts` / `subscription-activity.service.ts` when that story landed, which
 * corrected four drifts: `stripePriceId` was missing entirely, `planName` was documented as
 * falling back to the raw price id (it returns null), and the params type was missing
 * `includeDeleted` and `sortOrder`. `meta.truncated` is new — see the response type.
 * ------------------------------------------------------------------------------------ */

// The closed set from STORY-031's acceptance criteria. Anything the mapper cannot narrate
// degrades to "other" rather than being dropped, so the feed stays one-for-one with
// `billing_history`.
export type BackOfficeActivityKind =
  | "subscription.started"
  | "plan.changed"
  | "status.changed"
  | "renewed"
  | "cancel_scheduled"
  | "cancel_reverted"
  | "subscription.canceled"
  | "invoice.paid"
  | "invoice.payment_failed"
  | "card.changed"
  | "other";

export interface BackOfficeActivityPlanRef {
  /** `null` when the Stripe price id maps to no local plan — a plan deleted since the event. */
  planCode: string | null;
  /**
   * `null` in that same case — it does NOT fall back to the raw price id. Render
   * `stripePriceId` when this is null, or the label comes out empty for exactly the
   * unresolved case that most needs one.
   */
  planName: string | null;
  interval: BackOfficePlanInterval | null;
  /**
   * The raw Stripe price id, always present. It is the only identifier available when the
   * price maps to no local plan.
   */
  stripePriceId: string | null;
}

export interface BackOfficeActivityItem {
  id: string;
  occurredAt: string;
  kind: BackOfficeActivityKind;
  title: string;
  detail: string | null;
  /**
   * Both sides of a transition, whose shape depends on `kind`: a plan ref for
   * "plan.changed", a bare status string for "status.changed", null otherwise. Narrow on
   * `kind` before reading it.
   */
  from: BackOfficeActivityPlanRef | string | null;
  to: BackOfficeActivityPlanRef | string | null;
  amountCents: number | null;
  currency: string | null;
  /** The raw Stripe event type, kept alongside the narrated `kind`. */
  eventType: string;
  stripeEventId: string | null;
  invoiceUrl: string | null;
}

export interface BackOfficeActivityParams {
  tenantId: string;
  page?: number;
  limit?: number;
  kind?: BackOfficeActivityKind[];
  /** ISO 8601, inclusive. A date-only value is midnight. */
  from?: string;
  /** ISO 8601, inclusive. A date-only value covers that whole day. */
  to?: string;
  /** Required to reach a soft-deleted organization's timeline — without it the route 404s. */
  includeDeleted?: boolean;
  /** Direction only. The backend fixes the sort to `occurred_at, id` and ignores `sortBy`. */
  sortOrder?: "asc" | "desc";
}

export interface BackOfficeActivityResponse {
  data: BackOfficeActivityItem[];
  meta: BackOfficePaginationMeta & {
    /**
     * A `kind` filter is applied in memory — `kind` is derived from the Stripe payload, not
     * stored — over a bounded scan of history. When that scan truncates, this is `true`,
     * `total` is a lower bound, and `hasNextPage` describes only the scanned window. Surface
     * it: otherwise "no plan changes" is indistinguishable from "none in recent history".
     * Always `false` on an unfiltered read, which paginates in SQL.
     */
    truncated: boolean;
  };
}

/* ---- Plan management (back-office/plans/dto/plan.dto.ts) ---- */

/**
 * The entitlement set a plan grants. Structurally identical to the customer API's
 * `PlanLimits` and re-declared rather than imported so the two can diverge if the staff
 * view ever needs a field customers do not see. `null` on a numeric means **unlimited**.
 */
export type BackOfficePlanLimits = PlanLimits;

/** One plan as `GET /back-office/plans` returns it (BackOfficePlanDto). */
export interface BackOfficePlan {
  id: string;
  name: string;
  code: string;
  /** Monthly price in **cents**, as stored and as Stripe expects. */
  priceAmount: number;
  priceAmountYearly: number | null;
  discountPercent: number | null;
  currency: string;
  interval: BackOfficePlanInterval;
  /** Legacy mirror of `limits.maxUsers`; the backend keeps it in sync and ignores it on write. */
  maxUsers: number | null;
  limits: BackOfficePlanLimits | null;
  active: boolean;
  /**
   * Whether a Stripe product + monthly price are attached **in this environment**. False
   * means the plan cannot be checked out until `scripts/setup-stripe-products.ts` links it,
   * and that editing its price changes only what the catalog displays.
   */
  stripeLinked: boolean;
  /** Live subscriptions on this plan — what a limits or price edit actually touches. */
  subscriberCount: number;
  /** True for codes the product resolves by name; these cannot be retired or deactivated. */
  protected: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Body for `POST /back-office/plans`. Prices in cents. */
export interface BackOfficeCreatePlanRequest {
  name: string;
  /** Lowercase kebab-case, immutable once created. */
  code: string;
  priceAmount: number;
  priceAmountYearly?: number | null;
  discountPercent?: number | null;
  currency?: string;
  interval?: BackOfficePlanInterval;
  limits?: BackOfficePlanLimits | null;
  active?: boolean;
}

/**
 * Body for `PATCH /back-office/plans/:id`. `code` is deliberately absent: the product
 * resolves plans by code, so the backend ignores it and renaming is not offered.
 */
export type BackOfficeUpdatePlanRequest = Partial<Omit<BackOfficeCreatePlanRequest, "code">>;

// This is its own createApi, not baseApi.injectEndpoints — baseApi's baseQuery is
// bound to the customer axiosInstance, so injecting here would send the customer's
// accessToken on back-office requests instead of boAccessToken. See ADR-001.
export const backofficeApi = createApi({
  reducerPath: "backofficeApi",
  baseQuery: backofficeBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  }),
  tagTypes: [
    "BackofficeMe",
    "BackOfficeSubscriptions",
    "BackOfficeOrg",
    "BackOfficeEvents",
    "BackOfficePlans",
  ],
  endpoints: (builder) => ({
    backofficeLogin: builder.mutation<
      BackofficeSessionResponse,
      BackofficeLoginRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/login",
        method: "POST",
        data: body,
      }),
      transformResponse: unwrapEnvelope<BackofficeSessionResponse>,
    }),
    backofficeRefresh: builder.mutation<
      BackofficeSessionResponse,
      BackofficeRefreshRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/refresh",
        method: "POST",
        data: body,
      }),
      transformResponse: unwrapEnvelope<BackofficeSessionResponse>,
    }),
    // 204 No Content on success — no envelope, no body.
    backofficeLogout: builder.mutation<void, void>({
      query: () => ({
        url: "/back-office/auth/logout",
        method: "POST",
      }),
    }),
    getBackofficeMe: builder.query<BackofficeMeResponse, void>({
      query: () => ({
        url: "/back-office/auth/me",
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackofficeMeResponse>,
      providesTags: ["BackofficeMe"],
    }),
    backofficeChangePassword: builder.mutation<
      void,
      BackofficeChangePasswordRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/change-password",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["BackofficeMe"],
    }),

    getBackOfficeSubscriptions: builder.query<
      BackOfficeSubscriptionListResponse,
      BackOfficeSubscriptionListParams | void
    >({
      query: (params) => ({
        url: "/back-office/billing/subscriptions",
        method: "GET",
        params: params ?? undefined,
      }),
      transformResponse: unwrapEnvelope<BackOfficeSubscriptionListResponse>,
      // A list provides a `LIST` sentinel plus one tag per row, rather than the bare
      // `"BackOfficeSubscriptions"`. RTK Query treats a bare tag as `{ type, id: undefined }`
      // and matches tags exactly, so invalidating the bare form would leave every id-scoped
      // entry — an open detail pane, say — stale. EPIC-06 is read-only so nothing invalidates
      // yet; the point is that when something does, it works without restructuring this slice.
      providesTags: (result) => [
        { type: "BackOfficeSubscriptions" as const, id: "LIST" },
        ...(result?.data ?? []).map((row) => ({
          type: "BackOfficeSubscriptions" as const,
          id: row.tenantId,
        })),
      ],
    }),
    getBackOfficeSubscriptionSummary: builder.query<
      BackOfficeSubscriptionSummary,
      BackOfficeSubscriptionFilters | void
    >({
      query: (filters) => ({
        url: "/back-office/billing/subscriptions/summary",
        method: "GET",
        params: filters ?? undefined,
      }),
      transformResponse: unwrapEnvelope<BackOfficeSubscriptionSummary>,
      providesTags: [{ type: "BackOfficeSubscriptions", id: "SUMMARY" }],
    }),

    getBackOfficeEvents: builder.query<
      BackOfficeEventListResponse,
      BackOfficeEventListParams | void
    >({
      // Query string built by hand — see `toQueryString` for why `eventType` cannot go
      // through axios's default params serializer.
      query: (params) => ({
        url: `/back-office/billing/events${toQueryString({ ...params })}`,
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficeEventListResponse>,
      providesTags: (result) => [
        { type: "BackOfficeEvents" as const, id: "LIST" },
        ...(result?.data ?? []).map((event) => ({
          type: "BackOfficeEvents" as const,
          id: event.id,
        })),
      ],
    }),
    getBackOfficeEventTypes: builder.query<BackOfficeEventTypeCount[], void>({
      query: () => ({
        url: "/back-office/billing/events/event-types",
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficeEventTypeCount[]>,
      providesTags: [{ type: "BackOfficeEvents", id: "TYPES" }],
    }),
    getBackOfficeEventSummary: builder.query<BackOfficeEventsSummary, void>({
      query: () => ({
        url: "/back-office/billing/events/summary",
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficeEventsSummary>,
      providesTags: [{ type: "BackOfficeEvents", id: "SUMMARY" }],
    }),
    // Gated on `events.payload.read`, which a read_only account does not hold — this route
    // 403s for them while the feed above still loads. Hide the affordance with
    // useBackofficePermissions().canReadEventPayload.
    getBackOfficeEvent: builder.query<BackOfficeBillingEventDetail, string>({
      // `encodeURIComponent`, not bare interpolation: `id` reaches this hook from a route
      // param, and an id carrying `?` or `../` would otherwise rewrite the request path —
      // appending an operator-invisible query param, or steering the staff bearer token at
      // a different endpoint on the API origin. The same applies to every `tenantId` below.
      query: (id) => ({
        url: `/back-office/billing/events/${encodeURIComponent(id)}`,
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficeBillingEventDetail>,
      providesTags: (result, error, id) => [{ type: "BackOfficeEvents", id }],
    }),

    getBackOfficeOrganization: builder.query<
      BackOfficeOrganizationDetail,
      BackOfficeOrganizationParams
    >({
      query: ({ tenantId, ...params }) => ({
        url: `/back-office/billing/organizations/${encodeURIComponent(tenantId)}`,
        method: "GET",
        params,
      }),
      transformResponse: unwrapEnvelope<BackOfficeOrganizationDetail>,
      providesTags: (result, error, { tenantId }) => [
        { type: "BackOfficeOrg", id: tenantId },
      ],
    }),
    getBackOfficeOrganizationInvoices: builder.query<
      BackOfficeOrganizationInvoicesResponse,
      BackOfficeOrganizationInvoicesParams
    >({
      query: ({ tenantId, ...params }) => ({
        url: `/back-office/billing/organizations/${encodeURIComponent(tenantId)}/invoices`,
        method: "GET",
        params,
      }),
      transformResponse: unwrapEnvelope<BackOfficeOrganizationInvoicesResponse>,
      providesTags: (result, error, { tenantId }) => [
        { type: "BackOfficeOrg", id: tenantId },
      ],
    }),
    getBackOfficeOrganizationActivity: builder.query<
      BackOfficeActivityResponse,
      BackOfficeActivityParams
    >({
      // `kind` is repeatable like `events`' `eventType`, so it takes the same hand-built
      // query string rather than axios's bracketed default.
      query: ({ tenantId, ...params }) => ({
        url: `/back-office/billing/organizations/${encodeURIComponent(
          tenantId
        )}/activity${toQueryString({ ...params })}`,
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficeActivityResponse>,
      providesTags: (result, error, { tenantId }) => [
        { type: "BackOfficeOrg", id: tenantId },
      ],
    }),

    /* ---- Plan management ---- */

    getBackOfficePlans: builder.query<BackOfficePlan[], { includeDeleted?: boolean } | void>({
      query: (params) => ({
        url: `/back-office/plans${toQueryString({ ...(params ?? {}) })}`,
        method: "GET",
      }),
      transformResponse: unwrapEnvelope<BackOfficePlan[]>,
      providesTags: [{ type: "BackOfficePlans", id: "LIST" }],
    }),

    // All three mutations invalidate the whole list rather than a single id. A plan edit
    // can change `subscriberCount` on no row but its own, but a create or retire changes
    // the list's membership and ordering, and the page renders one grid — so per-id
    // invalidation would buy nothing and risk a stale card next to a fresh one.
    createBackOfficePlan: builder.mutation<BackOfficePlan, BackOfficeCreatePlanRequest>({
      query: (body) => ({ url: "/back-office/plans", method: "POST", data: body }),
      transformResponse: unwrapEnvelope<BackOfficePlan>,
      invalidatesTags: [{ type: "BackOfficePlans", id: "LIST" }],
    }),

    updateBackOfficePlan: builder.mutation<
      BackOfficePlan,
      { id: string; body: BackOfficeUpdatePlanRequest }
    >({
      query: ({ id, body }) => ({
        url: `/back-office/plans/${encodeURIComponent(id)}`,
        method: "PATCH",
        data: body,
      }),
      transformResponse: unwrapEnvelope<BackOfficePlan>,
      invalidatesTags: [{ type: "BackOfficePlans", id: "LIST" }],
    }),

    retireBackOfficePlan: builder.mutation<BackOfficePlan, string>({
      query: (id) => ({
        url: `/back-office/plans/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      transformResponse: unwrapEnvelope<BackOfficePlan>,
      invalidatesTags: [{ type: "BackOfficePlans", id: "LIST" }],
    }),
  }),
});

export const {
  useBackofficeLoginMutation,
  useBackofficeRefreshMutation,
  useBackofficeLogoutMutation,
  useGetBackofficeMeQuery,
  useLazyGetBackofficeMeQuery,
  useBackofficeChangePasswordMutation,
  useGetBackOfficeSubscriptionsQuery,
  useGetBackOfficeSubscriptionSummaryQuery,
  useGetBackOfficeEventsQuery,
  useGetBackOfficeEventTypesQuery,
  useGetBackOfficeEventSummaryQuery,
  useGetBackOfficeEventQuery,
  useGetBackOfficeOrganizationQuery,
  useGetBackOfficeOrganizationInvoicesQuery,
  useGetBackOfficeOrganizationActivityQuery,
  useGetBackOfficePlansQuery,
  useCreateBackOfficePlanMutation,
  useUpdateBackOfficePlanMutation,
  useRetireBackOfficePlanMutation,
} = backofficeApi;
