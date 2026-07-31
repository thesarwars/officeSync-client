import React from "react";
import { PlanRevenue } from "../types";
import PreviewDataBadge from "../PreviewDataBadge";
import { formatCurrency } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

const PlanDistribution = ({ data }: { data: PlanRevenue[] }) => {
  const total = data.reduce((sum, plan) => sum + plan.revenue, 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 h-full">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold text-gray-950">
          Revenue by Plan
        </h2>
        <PreviewDataBadge />
      </div>
      <p className="mt-1 text-sm text-gray-500">Monthly recurring split</p>

      <div className="mt-5 flex flex-col gap-5">
        {data.map((plan) => {
          const percent = total === 0 ? 0 : Math.round((plan.revenue / total) * 100);
          return (
            <div key={plan.planId}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-700 truncate">
                  {plan.planName}
                </span>
                <span className="text-sm font-semibold text-gray-900 shrink-0">
                  {formatCurrency(plan.revenue)}
                </span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${plan.color}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-gray-400">
                <span>{plan.subscribers.toLocaleString()} subscribers</span>
                <span>{percent}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PlanDistribution;
