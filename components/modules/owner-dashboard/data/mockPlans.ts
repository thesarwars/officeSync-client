import { plans as billingPlans } from "@/components/modules/dashboard/settings/BillingAndPlans/mockData";
import { Plan } from "@/components/modules/dashboard/settings/BillingAndPlans/types";

/**
 * Plans shown in the back-office. We reuse the same mock data as the customer
 * Billing & Plans screen so the two stay visually consistent. The `current`
 * flag is irrelevant for the owner view, so it is stripped here.
 *
 * When the backend is ready this array is replaced by an API query.
 */
export const ownerPlans: Plan[] = billingPlans.map((plan) => ({
  ...plan,
  current: false,
}));

/** Options for the "Plans" sub-filter (used on the Users page). */
export const planOptions: { value: string; label: string }[] = ownerPlans.map(
  (plan) => ({ value: plan.id, label: plan.name }),
);
