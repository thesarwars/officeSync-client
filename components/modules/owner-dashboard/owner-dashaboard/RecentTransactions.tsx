import React from "react";
import { RevenueTransaction } from "../types";
import PreviewDataBadge from "../PreviewDataBadge";
import {
  formatCurrency,
  formatDate,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

const STATUS_STYLES: Record<RevenueTransaction["status"], string> = {
  success: "bg-green-50 text-green-600",
  pending: "bg-amber-50 text-amber-600",
  failed: "bg-red-50 text-red-600",
};

const GRID = "grid grid-cols-[2fr_1.2fr_0.9fr_1fr_0.9fr] gap-4";

const RecentTransactions = ({ data }: { data: RevenueTransaction[] }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-semibold text-gray-950">
            Recent Transactions
          </h2>
          <PreviewDataBadge />
        </div>
        <p className="mt-1 text-sm text-gray-500">Latest payments received</p>
      </div>

      <div className="w-full overflow-x-auto">
        <div className="min-w-[720px]">
          <div
            className={`${GRID} h-11 px-5 border-b border-gray-100 items-center text-sm font-medium text-gray-950`}
          >
            <span>Customer</span>
            <span>Plan</span>
            <span>Amount</span>
            <span>Date</span>
            <span className="text-right">Status</span>
          </div>

          {data.map((txn) => (
            <div
              key={txn.id}
              className={`${GRID} min-h-[56px] px-5 py-3 border-b border-gray-50 items-center hover:bg-gray-50 transition-colors`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {txn.user}
                </p>
                <p className="text-xs text-gray-500 truncate">{txn.email}</p>
              </div>
              <span className="text-sm text-gray-600 truncate">
                {txn.planName}
              </span>
              <span className="text-sm font-medium text-gray-900">
                {formatCurrency(txn.amount)}
              </span>
              <span className="text-sm text-gray-600">
                {formatDate(txn.date)}
              </span>
              <div className="flex justify-end">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[txn.status]}`}
                >
                  {txn.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentTransactions;
