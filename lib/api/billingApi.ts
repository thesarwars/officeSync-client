import { baseApi } from "./baseApi";

export interface PlanLimits {
  maxUsers: number | null;
  maxProjects: number | null;
  maxTasks: number | null;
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
  currency: string;
  limits: PlanLimits;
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
  }),
});

export const { useGetSubscriptionQuery, useGetUsageQuery, useGetPlansQuery } = billingApi;
