import { Plan } from "@/components/modules/dashboard/settings/BillingAndPlans/types";

/** Whether a user is on a free plan or a paid plan. */
export type UserStatus = "free" | "paid";

/** The status filter applied on the Users page / sidebar. */
export type UserStatusFilter = "all" | UserStatus;

/** A single user/account in the back-office Users table. */
export interface OwnerUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  /** The workspace this user owns / belongs to. */
  workspace: string;
  /** Id of the plan the user is subscribed to (matches Plan.id). */
  planId: string;
  planName: string;
  status: UserStatus;
  /** ISO date string for when the account was created. */
  joinedAt: string;
}

/** A single point on the revenue-over-time chart. */
export interface RevenuePoint {
  /** Short month label, e.g. "Jan". */
  label: string;
  revenue: number;
}

/** Headline metric shown in a revenue stat card. */
export interface RevenueStat {
  id: string;
  label: string;
  value: string;
  /** Percentage change vs. the previous period (e.g. 12.5 or -3.2). */
  change: number;
  /** Helper text below the change, e.g. "vs last month". */
  hint: string;
}

/** Revenue contribution of a single plan. */
export interface PlanRevenue {
  planId: string;
  planName: string;
  subscribers: number;
  revenue: number;
  /** Tailwind background class used for the distribution bar. */
  color: string;
}

/** A recent payment shown in the revenue transactions list. */
export interface RevenueTransaction {
  id: string;
  user: string;
  email: string;
  planName: string;
  amount: number;
  /** ISO date string. */
  date: string;
  status: "success" | "pending" | "failed";
}

export type { Plan };
