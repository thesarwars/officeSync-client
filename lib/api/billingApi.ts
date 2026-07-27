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

/** Real Stripe invoice statuses (STORY-025), as stored on `invoices.status`. */
export type BillingInvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";

export interface BillingInvoice {
  id: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: BillingInvoiceStatus;
  billingReason: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}

/** The card on file, read live from Stripe (STORY-026); null when none. */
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
    getInvoices: builder.query<BillingInvoice[], void>({
      query: () => ({ url: "/billing/invoices", method: "GET" }),
      transformResponse: unwrap<BillingInvoice[]>,
      providesTags: ["Billing"],
    }),
    getPaymentMethod: builder.query<{ card: BillingCard | null }, void>({
      query: () => ({ url: "/billing/payment-method", method: "GET" }),
      transformResponse: unwrap<{ card: BillingCard | null }>,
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
  useGetInvoicesQuery,
  useGetPaymentMethodQuery,
} = billingApi;
