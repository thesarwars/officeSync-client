import moment from "moment";
import type { PlanLimits } from "@/lib/api/billingApi";

/** Format an ISO date string into the app's "13 Aug 2025" style. */
export const formatDate = (iso: string): string => moment(iso).format("DD MMM YYYY");

/** Format a number as USD currency, e.g. 79 -> "$79.00". */
export const formatCurrency = (amount: number): string =>
  `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** Format a Stripe-style cents amount using the invoice's own ISO currency code. */
export const formatInvoiceAmount = (amountCents: number, currency: string): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "USD").toUpperCase(),
    }).format(amountCents / 100);
  } catch {
    return `$${(amountCents / 100).toFixed(2)}`;
  }
};

/** Human label for a Stripe invoice `billing_reason`, e.g. "subscription_cycle". */
const BILLING_REASON_LABELS: Record<string, string> = {
  subscription_create: "New subscription",
  subscription_cycle: "Subscription renewal",
  subscription_update: "Plan change",
  subscription_threshold: "Usage threshold",
  manual: "Manual invoice",
  upcoming: "Upcoming invoice",
  subscription: "Subscription",
  invoiceitem: "Invoice item",
};
export const formatBillingReason = (reason: string | null): string =>
  (reason && BILLING_REASON_LABELS[reason]) || "Invoice";

/** Format a plan's monthly/yearly price (Stripe-style cents) using its own
 * currency. A literal `0` (the Free tier) renders as a bare "$0" rather than
 * "$0.00" — everything else reuses the same `Intl.NumberFormat` currency
 * formatting as invoices. */
export const formatPlanPrice = (amountCents: number, currency: string): string =>
  amountCents === 0 ? "$0" : formatInvoiceAmount(amountCents, currency);

const BYTES_PER_GB = 1024 * 1024 * 1024;

export type PlanBadgeTone = "free" | "pro" | "business" | "advance";

export interface PlanPresentation {
  /** Short chip label, e.g. "PRO". */
  badge: string;
  tone: PlanBadgeTone;
  /** Visually highlighted (dark) card. */
  highlighted: boolean;
}

/** Presentation-only chrome for the real plan catalog (`GET /billing/plans`)
 * keyed by plan `code` — badge label/tone and which card is highlighted.
 * Never pricing or feature copy; those are always derived straight from the
 * plan's own fields/limits below. Unknown codes fall back to a neutral style
 * so a new plan added on the backend still renders instead of disappearing. */
const PLAN_PRESENTATION: Record<string, PlanPresentation> = {
  free: { badge: "FREE", tone: "free", highlighted: false },
  pro: { badge: "PRO", tone: "pro", highlighted: true },
  business: { badge: "BUSINESS", tone: "business", highlighted: false },
  enterprise: { badge: "ADVANCE", tone: "advance", highlighted: false },
};

export const getPlanPresentation = (code: string): PlanPresentation =>
  PLAN_PRESENTATION[code] ?? { badge: code.toUpperCase(), tone: "free", highlighted: false };

/**
 * Feature bullets for a plan card, derived entirely from its `limits` (never
 * invented copy). Seat/usage caps come first since they most directly answer
 * "what do I get", then whichever feature flags are on, then history
 * retention if there's still room — capped at 7 lines so the highest tiers
 * (mostly "Unlimited"/all-flags-on) don't turn into a wall of text.
 */
export const buildPlanFeatures = (limits: PlanLimits | null): string[] => {
  // Defensive: a plan row with no `limits` jsonb (e.g. a legacy/misconfigured
  // plan) can't describe itself — render no bullets rather than crashing.
  if (!limits) return [];

  const bullets: string[] = [
    limits.maxUsers === null
      ? "Unlimited team members"
      : `${limits.maxUsers} team member${limits.maxUsers === 1 ? "" : "s"}`,
    limits.maxProjects === null
      ? "Unlimited projects"
      : `${limits.maxProjects} project${limits.maxProjects === 1 ? "" : "s"}`,
    limits.maxTasks === null ? "Unlimited tasks" : `${limits.maxTasks} tasks`,
    limits.storageBytes === null
      ? "Unlimited storage"
      : `${Math.round(limits.storageBytes / BYTES_PER_GB)} GB storage`,
    limits.guestsEnabled
      ? limits.maxGuestsTotal === null
        ? "Unlimited guests"
        : `${limits.maxGuestsTotal} guests${
            limits.maxGuestsPerProject !== null ? ` (${limits.maxGuestsPerProject} per project)` : ""
          }`
      : "No guest access",
  ];

  if (limits.ganttEnabled) bullets.push("Gantt charts");
  if (limits.advancedSearch) bullets.push("Advanced search");
  if (limits.followUpReminders) bullets.push("Follow-up reminders");
  if (limits.emailSignature) bullets.push("Email signature");

  bullets.push(limits.historyDays === null ? "Unlimited history" : `${limits.historyDays}-day history`);

  return bullets.slice(0, 7);
};
