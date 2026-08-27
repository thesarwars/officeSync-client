import { baseApi } from "./baseApi";

export interface PlanLimits {
  maxUsers: number | null;
  maxProjects: number | null;
  maxTasks: number | null;
  maxGuestsTotal: number | null;
  maxGuestsPerProject: number | null;
  storageBytes: number | null;
  historyDays: number | null;
  ganttEnabled: boolean;
  advancedSearch: boolean;
  followUpReminders: boolean;
  emailSignature: boolean;
  guestsEnabled: boolean;
}

export interface BillingSubscription {
  planCode: string;
  planName: string;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /**
   * Whether a Stripe subscription backs this plan (EPIC-07). This is what decides
   * between checkout and change-plan — `status` cannot, because a Free workspace
   * is `active` too, and sending an existing subscriber through checkout is what
   * used to create a second subscription and bill them twice.
   */
  hasStripeSubscription: boolean;
  limits: PlanLimits;
}

export interface BillingUsage {
  limits: PlanLimits;
  usage: { projects: number; tasks: number; users: number; guests: number; storageBytes: number };
}

export interface BillingPlan {
  code: string;
  name: string;
  priceAmount: number;
  priceAmountYearly: number | null;
  /** Optional campaign discount percent (0-100), null when none is configured. */
  discountPercent: number | null;
  currency: string;
  limits: PlanLimits;
}

/** Checkout is self-serve only for Pro/Business (STORY-023); Free has no Stripe
 * price and Enterprise is negotiated out-of-band. */
export type CheckoutPlanCode = "pro" | "business";
export type BillingInterval = "month" | "year";

export interface CreateCheckoutRequest {
  planCode: CheckoutPlanCode;
  interval: BillingInterval;
}

export interface CheckoutSessionResponse {
  url: string;
}

/** Body for moving an existing subscription to another plan (EPIC-07, STORY-041). */
export interface ChangePlanRequest {
  planCode: CheckoutPlanCode;
  interval: BillingInterval;
}

export interface ChangePlanResponse {
  planCode: string;
  interval: BillingInterval;
  status: string;
  /** Whether the change raised or lowered the annualised bill — decides the confirmation copy. */
  direction: "upgrade" | "downgrade";
}

export interface CancellationResponse {
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
}

/**
 * Machine codes the billing endpoints return alongside a 409, so the UI can send
 * the user to the action that *is* available instead of showing a dead end.
 */
export type BillingErrorCode =
  | "SUBSCRIPTION_EXISTS"
  | "NO_ACTIVE_SUBSCRIPTION"
  | "ALREADY_ON_PLAN"
  | "NOT_SCHEDULED_TO_CANCEL";

/** Reads `{ code, message }` off an RTK Query error without asserting a shape that may not be there. */
export const billingError = (error: unknown): { code?: BillingErrorCode; message?: string } =>
  (error as { data?: { code?: BillingErrorCode; message?: string } })?.data ?? {};

/** Real Stripe invoice statuses (STORY-025), as stored on `invoices.status`. */
export type BillingInvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";

export interface BillingInvoice {
  id: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: BillingInvoiceStatus;
  billingReason: string | null;
  /** The plan this invoice was for, snapshotted when it was issued; null for older rows. */
  planName: string | null;
  /** Stripe's human-facing number, e.g. "5BFNK1MW-0002". Null until Stripe finalizes the invoice. */
  invoiceNumber: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}

/**
 * The card-shaped view the **back-office** organization detail returns (EPIC-06),
 * and the only payment-method shape the client still renders — the customer-facing
 * panel now sends people straight to Stripe's portal instead of describing the
 * method itself.
 *
 * It is `null` for Stripe Link and anything else with no card object, so a
 * Link-paying customer reads as "no card" on that back-office page. That is a real
 * remaining gap there. `GET /billing/payment-method` still exists on the API and
 * answers correctly for any method type, if a screen ever needs it again.
 */
export interface BillingCard {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

const unwrap = <T>(res: { data?: T } | T): T =>
  (res && typeof res === "object" && "data" in res ? (res as { data: T }).data : (res as T));

export const billingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSubscription: builder.query<BillingSubscription, void>({
      query: () => ({ url: "/billing/subscription", method: "GET" }),
      transformResponse: unwrap<BillingSubscription>,
      providesTags: ["Billing"],
    }),
    getUsage: builder.query<BillingUsage, void>({
      query: () => ({ url: "/billing/usage", method: "GET" }),
      transformResponse: unwrap<BillingUsage>,
      providesTags: ["Billing"],
    }),
    getPlans: builder.query<BillingPlan[], void>({
      query: () => ({ url: "/billing/plans", method: "GET" }),
      transformResponse: unwrap<BillingPlan[]>,
      providesTags: ["Billing"],
    }),
    createCheckout: builder.mutation<CheckoutSessionResponse, CreateCheckoutRequest>({
      query: (data) => ({ url: "/billing/checkout", method: "POST", data }),
      transformResponse: unwrap<CheckoutSessionResponse>,
    }),
    createPortalSession: builder.mutation<CheckoutSessionResponse, void>({
      query: () => ({ url: "/billing/portal", method: "POST" }),
      transformResponse: unwrap<CheckoutSessionResponse>,
    }),
    // The three below all change the subscription in place, so the cached plan,
    // usage and limits are stale the moment they succeed. Checkout deliberately
    // does not invalidate: it navigates away to Stripe, and the state that matters
    // arrives by webhook while the user is off-site.
    changePlan: builder.mutation<ChangePlanResponse, ChangePlanRequest>({
      query: (data) => ({ url: "/billing/change-plan", method: "POST", data }),
      transformResponse: unwrap<ChangePlanResponse>,
      invalidatesTags: ["Billing"],
    }),
    cancelSubscription: builder.mutation<CancellationResponse, void>({
      query: () => ({ url: "/billing/cancel", method: "POST" }),
      transformResponse: unwrap<CancellationResponse>,
      invalidatesTags: ["Billing"],
    }),
    resumeSubscription: builder.mutation<CancellationResponse, void>({
      query: () => ({ url: "/billing/resume", method: "POST" }),
      transformResponse: unwrap<CancellationResponse>,
      invalidatesTags: ["Billing"],
    }),
    getInvoices: builder.query<BillingInvoice[], void>({
      query: () => ({ url: "/billing/invoices", method: "GET" }),
      transformResponse: unwrap<BillingInvoice[]>,
      providesTags: ["Billing"],
    }),
  }),
});

export const {
  useGetSubscriptionQuery,
  useGetUsageQuery,
  useGetPlansQuery,
  useCreateCheckoutMutation,
  useCreatePortalSessionMutation,
  useChangePlanMutation,
  useCancelSubscriptionMutation,
  useResumeSubscriptionMutation,
  useGetInvoicesQuery,
} = billingApi;
