import React from "react";
import { BillingCycle, CurrentSubscription } from "./types";
import { formatCurrency, formatDate } from "./utils";

interface PlanSummaryProps {
  subscription: CurrentSubscription;
  billingCycle: BillingCycle;
  onToggleCycle: () => void;
  onUpgrade: () => void;
  onCancel: () => void;
}

interface SummaryItemProps {
  label: string;
  children: React.ReactNode;
}

const SummaryItem = ({ label, children }: SummaryItemProps) => (
  <div className="px-0 lg:px-6 py-3 lg:py-0 lg:first:pl-0 lg:border-l lg:border-gray-200 lg:first:border-l-0">
    <div className="text-base font-semibold text-gray-950">{children}</div>
    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-400">
      {label}
    </p>
  </div>
);

const PlanSummary = ({
  subscription,
  billingCycle,
  onToggleCycle,
  onUpgrade,
  onCancel,
}: PlanSummaryProps) => {
  const isMonthly = billingCycle === "monthly";
  const price = isMonthly
    ? subscription.monthlyPrice
    : subscription.yearlyPrice;
  const priceLabel = isMonthly ? "Price / Month" : "Price / Year";

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:p-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-gray-950">Plan Summary</h2>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 sm:flex-none h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            Cancel Plan
          </button>
          <button
            type="button"
            onClick={onUpgrade}
            className="flex-1 sm:flex-none h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Upgrade Plan
          </button>
        </div>
      </div>

      <div className="my-5 border-t border-gray-100" />

      {/* Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-1 lg:gap-y-0 divide-y divide-gray-100 lg:divide-y-0">
        <SummaryItem label="Plan Type">{subscription.planName}</SummaryItem>

        <SummaryItem label={priceLabel}>{formatCurrency(price)}</SummaryItem>

        <SummaryItem label="Payment Cycle">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="capitalize">{billingCycle}</span>
            <button
              type="button"
              onClick={onToggleCycle}
              className="inline-flex items-center px-2 py-0.5 rounded-md bg-green-50 text-green-600 text-[10px] font-semibold uppercase tracking-wide hover:bg-green-100 transition-colors cursor-pointer"
            >
              Switch to {isMonthly ? "Yearly" : "Monthly"}
            </button>
          </div>
        </SummaryItem>

        <SummaryItem label="Next Billing">
          {formatDate(subscription.nextBilling)}
        </SummaryItem>
      </div>
    </div>
  );
};

export default PlanSummary;
