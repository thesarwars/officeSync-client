"use client";

import React from "react";
import type { BackOfficeSubscriptionSummary } from "@/lib/api/backofficeApi";
import { formatInvoiceAmount } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SummaryStatCard, {
  SummaryStatCardSkeleton,
} from "../shared/SummaryStatCard";
import QueryErrorState from "../shared/QueryErrorState";

interface SubscriptionsSummaryProps {
  summary: BackOfficeSubscriptionSummary | undefined;
  isLoading: boolean;
  /**
   * A read is in flight for the *current* filters while `summary` still holds the previous
   * filters' counters. RTK Query retains `data` across an arg change, so without this the
   * strip renders last filter's numbers under the hint "Matching the current filters" — and
   * these four aggregates scan the whole tenants table, so they routinely land after the
   * indexed page read that repaints the table beside them.
   */
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

const GRID = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4";

const countLabel = (count: number, singular: string): string =>
  `${count.toLocaleString()} ${singular}${count === 1 ? "" : "s"}`;

const SubscriptionsSummary = ({
  summary,
  isLoading,
  isFetching,
  isError,
  onRetry,
}: SubscriptionsSummaryProps) => {
  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200">
        <QueryErrorState
          title="Could not load the subscription summary."
          description="The counts below the filters are unavailable. The organization list is loaded separately and may still be showing."
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (isLoading || !summary) {
    return (
      <div className={GRID}>
        {Array.from({ length: 4 }, (_, index) => (
          <SummaryStatCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  const total = summary.totalOrganizations;

  const isStale = isFetching && !isLoading;

  return (
    <div
      aria-busy={isFetching}
      className={`flex flex-col gap-3 ${isStale ? "opacity-60 transition-opacity" : ""}`}
    >
      <div className={GRID}>
        <SummaryStatCard
          label="Organizations"
          value={total.toLocaleString()}
          hint="Matching the current filters"
        />
        <SummaryStatCard
          label="Paying"
          value={summary.payingOrganizations.toLocaleString()}
          hint={`of ${countLabel(total, "organization")}`}
        />
        <SummaryStatCard
          label="At risk"
          value={summary.atRiskOrganizations.toLocaleString()}
          hint="Past due or suspended"
        />
        <SummaryStatCard
          label="Canceling at period end"
          value={summary.cancelingAtPeriodEnd.toLocaleString()}
          hint="Still active, will not renew"
        />

        {/* One card per currency, never a blended total — the API reports money per currency
            precisely because adding EUR to USD produces a number that means nothing. An empty
            array renders no card at all rather than a "$0" that reads as zero revenue. */}
        {summary.normalizedMonthlyByCurrency.map((entry) => (
          <SummaryStatCard
            key={entry.currency}
            label={`Monthly list price (${entry.currency.toUpperCase()})`}
            value={formatInvoiceAmount(entry.amountCents, entry.currency)}
            hint={`across ${countLabel(entry.organizations, "organization")}`}
          />
        ))}
      </div>

      <p className="text-xs text-gray-400">
        Monthly figures are the sum of plan <strong>list prices</strong>, not invoiced
        revenue, and are never combined across currencies.
      </p>
    </div>
  );
};

export default SubscriptionsSummary;
