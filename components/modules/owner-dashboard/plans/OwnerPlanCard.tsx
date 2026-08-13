"use client";

import React from "react";
import { CircleCheck, Pencil, TriangleAlert, Trash2, Users } from "lucide-react";
import type { BackOfficePlan } from "@/lib/api/backofficeApi";
import { BillingCycle } from "@/components/modules/dashboard/settings/BillingAndPlans/types";
import {
  buildPlanFeatures,
  formatPlanPrice,
  getPlanPresentation,
  PlanBadgeTone,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

interface OwnerPlanCardProps {
  plan: BackOfficePlan;
  billingCycle: BillingCycle;
  /** Hidden entirely for roles without `plans.manage`. */
  canManage: boolean;
  onEdit: (plan: BackOfficePlan) => void;
  onRetire: (plan: BackOfficePlan) => void;
}

const BADGE_TONES: Record<PlanBadgeTone, string> = {
  free: "bg-amber-50 text-amber-600",
  pro: "bg-blue-600 text-white",
  business: "bg-purple-50 text-purple-600",
  advance: "bg-green-50 text-green-600",
};

/**
 * One plan in the back-office catalog.
 *
 * Badge chrome and feature bullets come from the same helpers the customer card uses
 * (`getPlanPresentation`, `buildPlanFeatures`), on purpose: this screen has to show what a
 * customer will actually see, and a second copy of that mapping is how the two drift. Every
 * figure below is a real column — nothing here is presentation copy the operator typed.
 *
 * The three chips under the price are the ones that change what an edit *means*, so they
 * are on the card rather than buried in the modal:
 * - subscriber count — how many live workspaces a limits change re-entitles;
 * - Stripe link — whether a price edit reaches billing or only the catalog;
 * - inactive — hidden from customers, still editable here.
 */
const OwnerPlanCard = ({
  plan,
  billingCycle,
  canManage,
  onEdit,
  onRetire,
}: OwnerPlanCardProps) => {
  const { badge, tone } = getPlanPresentation(plan.code);
  const isYearly = billingCycle === "yearly";
  const hasYearlyPrice = plan.priceAmountYearly !== null;

  /**
   * Enterprise is negotiated per customer, so its `price_amount` of 0 is a placeholder for
   * "talk to us" — not a free plan. Rendering it as "$0" put it beside Free at the same
   * price and made the most expensive tier look like the cheapest.
   *
   * Keyed on the plan code, matching `getPlanPresentation` and the customer-facing
   * `PlanCard`, which resolves the same tier to "Custom". The two have to agree: this
   * screen exists to show what a customer sees.
   */
  const isNegotiated = plan.code === "enterprise";

  // Falls back to the monthly figure with a note when a plan has no yearly price, rather
  // than rendering a price that is not on sale. A negotiated plan has no list price in
  // either cycle, so the note would be answering a question nobody asked.
  const showingMonthlyInstead = !isNegotiated && isYearly && !hasYearlyPrice;
  const price = isNegotiated
    ? "Custom"
    : formatPlanPrice(
        isYearly && hasYearlyPrice ? (plan.priceAmountYearly as number) : plan.priceAmount,
        plan.currency,
      );

  const features = buildPlanFeatures(plan.limits);

  return (
    <div
      className={`relative flex flex-col rounded-2xl border bg-white p-5 transition-shadow ${
        plan.active ? "border-gray-200" : "border-dashed border-gray-300 bg-gray-50/60"
      }`}
    >
      {/* Name + badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-gray-950">{plan.name}</h3>
          <p className="mt-0.5 font-mono text-xs text-gray-400">{plan.code}</p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${BADGE_TONES[tone]}`}
        >
          {badge}
        </span>
      </div>

      {/* Price */}
      <div className="mt-4 flex items-end gap-1">
        <span className="text-2xl font-semibold text-gray-950">{price}</span>
        {/* No cycle suffix on a negotiated plan — "Custom /month" reads as a rate. */}
        {!isNegotiated && (
          <span className="pb-1 text-sm text-gray-500">
            {isYearly && !showingMonthlyInstead ? "/year" : "/month"}
          </span>
        )}
      </div>
      {showingMonthlyInstead && (
        <p className="mt-1 text-xs text-gray-500">No yearly price — billed monthly</p>
      )}
      {plan.discountPercent !== null && (
        <p className="mt-1 text-xs font-medium text-green-600">
          {plan.discountPercent}% campaign discount
        </p>
      )}

      {/* State chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
          <Users className="h-3 w-3" />
          {plan.subscriberCount} subscriber{plan.subscriberCount === 1 ? "" : "s"}
        </span>

        {plan.stripeLinked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
            <CircleCheck className="h-3 w-3" />
            Stripe linked
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
            title="No Stripe product/price in this environment — customers cannot check this plan out."
          >
            <TriangleAlert className="h-3 w-3" />
            Not on Stripe
          </span>
        )}

        {!plan.active && (
          <span className="inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700">
            Inactive
          </span>
        )}
      </div>

      {/* Features, derived from limits */}
      {plan.limits ? (
        <ul className="mt-4 flex flex-1 flex-col gap-1.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-gray-600">
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-gray-300" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      ) : (
        // Not an empty state: a plan with no limits silently grants Free everywhere and is
        // filtered out of the customer catalog. That is a configuration gap, so say so.
        <p className="mt-4 flex-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          No limits configured — this plan resolves to Free entitlements and is hidden from
          customers.
        </p>
      )}

      {canManage && (
        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(plan)}
            // A negotiated tier has nothing on this card worth editing: its price is agreed
            // per customer rather than listed, and a per-customer allowance is applied
            // through `subscriptions.limits_override` — which wins over `plans.limits` — not
            // by editing the shared plan row every Enterprise customer resolves against.
            disabled={isNegotiated}
            title={
              isNegotiated
                ? "Enterprise is priced per customer. Agree terms out-of-band and apply the allowance on that organization's subscription, not on the shared plan."
                : undefined
            }
            className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onRetire(plan)}
            // Protected codes are resolved by name by the product, so the backend refuses
            // to retire them with a 409. Disabling here explains why instead of letting the
            // operator discover it through an error toast.
            disabled={plan.protected}
            title={
              plan.protected
                ? "This plan is resolved by code by the product (signup default, checkout, or entitlements fallback) and cannot be retired."
                : undefined
            }
            aria-label={`Retire ${plan.name}`}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default OwnerPlanCard;
