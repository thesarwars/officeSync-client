"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  useCreateCheckoutMutation,
  useGetPlansQuery,
  useGetSubscriptionQuery,
  useGetUsageQuery,
  type BillingPlan,
  type CheckoutPlanCode,
  type PlanLimits,
} from "@/lib/api/billingApi";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { BillingCycle } from "./types";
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

// Checkout is self-serve only for Pro/Business (STORY-023); Free has no
// Stripe price and Enterprise is negotiated out-of-band.
const CHECKOUT_PLAN_CODES: readonly CheckoutPlanCode[] = ["pro", "business"];
const isCheckoutPlanCode = (code: string): code is CheckoutPlanCode =>
  (CHECKOUT_PLAN_CODES as readonly string[]).includes(code);

/**
 * Plan + usage panel (EPIC-03, STORY-022). Real plan, usage meters, and enabled
 * features from the billing endpoints. The owner sees an Upgrade CTA (checkout
 * lands in EPIC-04); non-owners see it read-only.
 */
const UsageSection = () => {
  const { isOwner } = useRole();
  const { data: sub, isLoading: subLoading } = useGetSubscriptionQuery();
  const { data: usage, isLoading: usageLoading } = useGetUsageQuery();
  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const [createCheckout] = useCreateCheckoutMutation();
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  if (subLoading || usageLoading || !sub || !usage) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-center h-40">
        <LoadingSpinner />
      </div>
    );
  }

  const { limits } = usage;

  const handleSelectPlan = async (plan: BillingPlan) => {
    setIsUpgradeOpen(false);

    if (plan.code === "enterprise") {
      toast.info("Our sales team will reach out about the Enterprise plan.");
      return;
    }

    if (plan.code === "free") {
      toast.info("Downgrading to Free isn't self-serve yet — manage this from the billing portal.");
      return;
    }

    if (!isCheckoutPlanCode(plan.code)) {
      toast.info(`Switching to ${plan.name} isn't available for self-serve checkout yet.`);
      return;
    }

    // Business has no yearly Stripe price yet; fall back to monthly rather
    // than sending an interval the backend will 400 on.
    const interval =
      plan.code === "business" && plan.priceAmountYearly === null
        ? "month"
        : CYCLE_TO_INTERVAL[billingCycle];

    try {
      const res = await createCheckout({
        planCode: plan.code,
        interval,
      }).unwrap();
      window.location.href = res.url;
    } catch (error) {
      const message = (error as { data?: { message?: string } })?.data?.message;
      toast.error(message || "That plan isn't available for the selected billing interval.");
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-950">Current plan</h2>
          <p className="mt-1 text-sm text-gray-500">
            <span className="font-medium text-gray-900">{sub.planName}</span>
            {sub.status !== "none" && sub.status !== "active" && (
              <span className="ml-2 text-xs uppercase tracking-wide text-amber-600">{sub.status}</span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            isOwner
              ? setIsUpgradeOpen(true)
              : toast.info("Only the workspace owner can change the plan.")
          }
          disabled={!isOwner}
          className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          Upgrade Plan
        </button>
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
    </div>
  );
};

export default UsageSection;
