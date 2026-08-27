"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  billingError,
  useCancelSubscriptionMutation,
  useChangePlanMutation,
  useCreateCheckoutMutation,
  useCreatePortalSessionMutation,
  useGetPlansQuery,
  useGetSubscriptionQuery,
  useGetUsageQuery,
  useResumeSubscriptionMutation,
  type BillingPlan,
  type CheckoutPlanCode,
  type PlanLimits,
} from "@/lib/api/billingApi";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { BillingCycle } from "./types";
import { formatDate } from "./utils";
import CancelPlanModal from "./CancelPlanModal";
import UpgradePlanModal from "./UpgradePlanModal";

const GB = 1024 * 1024 * 1024;
const fmtBytes = (n: number) => (n >= GB ? `${(n / GB).toFixed(1)} GB` : `${(n / (1024 * 1024)).toFixed(0)} MB`);

/** One usage meter: used vs limit (null limit = unlimited). */
const Meter = ({ label, used, limit, format }: { label: string; used: number; limit: number | null; format?: (n: number) => string }) => {
  const fmt = format ?? ((n: number) => String(n));
  const pct = limit === null ? 0 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  const atLimit = limit !== null && used >= limit;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className={atLimit ? "text-red-600 font-medium" : "text-gray-500"}>
          {fmt(used)} {limit === null ? "/ Unlimited" : `/ ${fmt(limit)}`}
        </span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${atLimit ? "bg-red-500" : "bg-blue-600"}`}
          style={{ width: limit === null ? "8%" : `${pct}%` }}
        />
      </div>
    </div>
  );
};

const featureList: { key: keyof PlanLimits; label: string }[] = [
  { key: "ganttEnabled", label: "Gantt" },
  { key: "advancedSearch", label: "Advanced search" },
  { key: "followUpReminders", label: "Follow-up reminders" },
  { key: "emailSignature", label: "Email signature" },
  { key: "guestsEnabled", label: "Guests" },
];

const CYCLE_TO_INTERVAL: Record<BillingCycle, "month" | "year"> = {
  monthly: "month",
  yearly: "year",
};

// Self-serve tiers. Free has no Stripe price (leaving it is a cancellation, not a
// purchase) and Enterprise is negotiated out-of-band.
const CHECKOUT_PLAN_CODES: readonly CheckoutPlanCode[] = ["pro", "business"];
const isCheckoutPlanCode = (code: string): code is CheckoutPlanCode =>
  (CHECKOUT_PLAN_CODES as readonly string[]).includes(code);

/**
 * Plan + usage panel (EPIC-03 STORY-022, extended by EPIC-07 STORY-044).
 *
 * The one rule that shapes this component: **a workspace that already pays goes
 * through change-plan, never through checkout.** Checkout creates a subscription,
 * so sending an existing subscriber back through it left them holding two and
 * being billed for both. `hasStripeSubscription` is what decides, and the same
 * flag gates the portal link and Resume.
 *
 * There is no Cancel button. Cancelling is reachable by choosing Free in the plan
 * chooser, or in Stripe's own portal — a portal cancellation reaches us through
 * `customer.subscription.updated` either way, so the two routes converge. Resume
 * stays on the panel so an owner who cancelled in Stripe can undo it here without
 * going back.
 */
const UsageSection = () => {
  const { isOwner } = useRole();
  const { data: sub, isLoading: subLoading } = useGetSubscriptionQuery();
  const { data: usage, isLoading: usageLoading } = useGetUsageQuery();
  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const [createCheckout, { isLoading: isStartingCheckout }] = useCreateCheckoutMutation();
  const [changePlan, { isLoading: isChangingPlan }] = useChangePlanMutation();
  const [cancelSubscription, { isLoading: isCancelling }] = useCancelSubscriptionMutation();
  const [resumeSubscription, { isLoading: isResuming }] = useResumeSubscriptionMutation();
  const [createPortalSession, { isLoading: isOpeningPortal }] = useCreatePortalSessionMutation();
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  if (subLoading || usageLoading || !sub || !usage) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-center h-40">
        <LoadingSpinner />
      </div>
    );
  }

  const { limits } = usage;
  const isPaid = sub.hasStripeSubscription;
  const busy = isStartingCheckout || isChangingPlan || isCancelling || isResuming || isOpeningPortal;

  const ownerOnly = (action: () => void) => () =>
    isOwner ? action() : toast.info("Only the workspace owner can change the plan.");

  const handleSelectPlan = async (plan: BillingPlan) => {
    setIsUpgradeOpen(false);

    if (plan.code === "enterprise") {
      // Honest until STORY-046 wires a real inquiry: this records nothing and
      // notifies nobody, so it must not promise that anyone will call back.
      toast.info("Enterprise plans are arranged with our team — please get in touch to set one up.");
      return;
    }

    // Leaving a paid plan is a cancellation, not a purchase — there is no Free
    // price to check out into. This is the only in-app route to it: the panel
    // carries no Cancel button, so someone cancels either by choosing Free here or
    // in Stripe's portal, and the webhook reconciles whichever they used.
    if (plan.code === "free") {
      if (isPaid) setIsCancelOpen(true);
      else toast.info("This workspace is already on the Free plan.");
      return;
    }

    if (!isCheckoutPlanCode(plan.code)) {
      toast.info(`Switching to ${plan.name} isn't available for self-serve checkout yet.`);
      return;
    }

    // Business has no yearly Stripe price yet; fall back to monthly rather than
    // sending an interval the backend will 400 on.
    const interval =
      plan.code === "business" && plan.priceAmountYearly === null ? "month" : CYCLE_TO_INTERVAL[billingCycle];

    try {
      if (isPaid) {
        const res = await changePlan({ planCode: plan.code, interval }).unwrap();
        toast.success(
          res.direction === "upgrade"
            ? `Upgraded to ${plan.name}. You've been charged the prorated difference.`
            : `Moved to ${plan.name}. The unused time on your old plan is credited to your next invoice.`,
        );
        return;
      }

      const res = await createCheckout({ planCode: plan.code, interval }).unwrap();
      window.location.assign(res.url);
    } catch (error) {
      const { code, message } = billingError(error);

      // The subscription was created elsewhere (another tab, or the webhook landed
      // while this page was open). The cache is now wrong, and invalidating it
      // turns the button into the change-plan path on the next click.
      if (code === "SUBSCRIPTION_EXISTS") {
        toast.error("This workspace already has a subscription — reloading your plan details.");
        window.location.reload();
        return;
      }

      toast.error(message || "That plan isn't available for the selected billing interval.");
    }
  };

  const handleCancel = async () => {
    try {
      const res = await cancelSubscription().unwrap();
      setIsCancelOpen(false);
      toast.success(
        res.currentPeriodEnd
          ? `Your plan will not renew. You keep access until ${formatDate(res.currentPeriodEnd)}.`
          : "Your plan will not renew at the end of the current period.",
      );
    } catch (error) {
      toast.error(billingError(error).message || "Couldn't cancel the plan. Please try again.");
    }
  };

  // Stripe's hosted portal: the card on file, the receipts, and the tax/billing
  // details. It sits with the other subscription controls rather than under a
  // "Payment Method" heading of its own — everything it manages is the same
  // subscription this panel is about.
  const handleManageBilling = async () => {
    try {
      const res = await createPortalSession().unwrap();
      window.location.assign(res.url);
    } catch (error) {
      toast.error(billingError(error).message || "Couldn't open the billing portal.");
    }
  };

  const handleResume = async () => {
    try {
      await resumeSubscription().unwrap();
      toast.success("Your plan will renew as normal.");
    } catch (error) {
      toast.error(billingError(error).message || "Couldn't resume the plan. Please try again.");
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-950">Current plan</h2>
          <p className="mt-1 text-sm text-gray-500">
            <span className="font-medium text-gray-900">{sub.planName}</span>
            {sub.status !== "none" && sub.status !== "active" && (
              <span className="ml-2 text-xs uppercase tracking-wide text-amber-600">{sub.status}</span>
            )}
          </p>
          {/* Renewal state, stated plainly — a scheduled cancellation is easy to
              forget about and the workspace keeps working right up until it lands. */}
          {isPaid && sub.currentPeriodEnd && (
            <p className="mt-1 text-xs text-gray-400">
              {sub.cancelAtPeriodEnd
                ? `Cancels on ${formatDate(sub.currentPeriodEnd)} — access continues until then`
                : `Renews on ${formatDate(sub.currentPeriodEnd)}`}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isPaid && (
            <button
              type="button"
              onClick={ownerOnly(handleManageBilling)}
              disabled={!isOwner || busy}
              className="h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Manage subscription
            </button>
          )}
          {isPaid && sub.cancelAtPeriodEnd && (
            <button
              type="button"
              onClick={ownerOnly(handleResume)}
              disabled={!isOwner || busy}
              className="h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Resume plan
            </button>
          )}
          <button
            type="button"
            onClick={ownerOnly(() => setIsUpgradeOpen(true))}
            disabled={!isOwner || busy}
            className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isPaid ? "Change plan" : "Upgrade Plan"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Meter label="Projects" used={usage.usage.projects} limit={limits.maxProjects} />
        <Meter label="Tasks" used={usage.usage.tasks} limit={limits.maxTasks} />
        <Meter label="Members" used={usage.usage.users} limit={limits.maxUsers} />
        <Meter label="Storage" used={usage.usage.storageBytes} limit={limits.storageBytes} format={fmtBytes} />
        {/* Workspace-wide guest cap: the plan's maxGuestsTotal when guests are
            enabled (null = unlimited), else blocked at 0. */}
        <Meter
          label="Guests"
          used={usage.usage.guests}
          limit={limits.guestsEnabled ? limits.maxGuestsTotal : 0}
        />
      </div>

      <div className="mt-6 border-t border-gray-100 pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400 mb-2">Included features</p>
        <div className="flex flex-wrap gap-2">
          {featureList.map(({ key, label }) => (
            <span
              key={key}
              className={`text-xs px-2.5 py-1 rounded-full border ${
                limits[key]
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-gray-200 bg-gray-50 text-gray-400 line-through"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <UpgradePlanModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        plans={plansData ?? []}
        plansLoading={plansLoading}
        billingCycle={billingCycle}
        onCycleChange={setBillingCycle}
        currentPlanCode={sub.planCode}
        onSelectPlan={handleSelectPlan}
      />

      <CancelPlanModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleCancel}
        isLoading={isCancelling}
        planName={sub.planName}
        currentPeriodEnd={sub.currentPeriodEnd}
      />
    </div>
  );
};

export default UsageSection;
