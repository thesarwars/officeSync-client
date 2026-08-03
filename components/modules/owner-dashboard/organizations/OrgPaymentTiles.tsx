"use client";

import React from "react";
import type { BackOfficeOrganizationPayments } from "@/lib/api/backofficeApi";
import {
  formatDate,
  formatInvoiceAmount,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SummaryStatCard, {
  SummaryStatCardSkeleton,
} from "../shared/SummaryStatCard";
import { invoiceStatusLabel } from "./OrgInvoicesTable";

const GRID = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4";

interface OrgPaymentTilesProps {
  payments: BackOfficeOrganizationPayments | undefined;
  /** No payload has landed yet. */
  isLoading: boolean;
}

/**
 * The organization's payment posture.
 *
 * `SummaryStatCard`, not `owner-dashaboard/StatCard`: that card requires a `change` trend
 * percentage and this API returns no period-over-period data at all, so satisfying its prop
 * type would mean inventing a figure — the exact problem EPIC-06 exists to remove.
 *
 * Money is formatted with `formatInvoiceAmount(cents, currency)` rather than the story's
 * `formatCurrency`. `formatCurrency` hardcodes a `$` prefix and en-US grouping, and this
 * screen reports money **per currency** — a EUR organization would have had its totals
 * relabelled as dollars. `formatInvoiceAmount` is also the single cents→display helper, so
 * the conversion happens in one place rather than per component.
 */
const OrgPaymentTiles = ({ payments, isLoading }: OrgPaymentTilesProps) => {
  if (isLoading || !payments) {
    return (
      <div className={GRID}>
        {Array.from({ length: 3 }, (_, index) => (
          <SummaryStatCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  const currencies = payments.byCurrency;

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-gray-950">Payments</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          What this organization has been invoiced and what it has paid.
        </p>
      </div>

      {/* Organization-wide, not per currency: the API carries `lastPaymentAt`,
          `lastInvoiceStatus` and `nextRenewalAt` on `payments` itself, with no currency
          dimension. Repeating them inside each currency group — as the story's "one set per
          currency" wording implies — would print the same date under two headings and
          suggest a EUR renewal and a USD renewal existed separately. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SummaryStatCard
          label="Last payment"
          value={
            payments.lastPaymentAt
              ? formatDate(payments.lastPaymentAt)
              : "Never"
          }
          hint={
            payments.lastInvoiceStatus
              ? `Most recent invoice: ${invoiceStatusLabel(payments.lastInvoiceStatus)}`
              : "No invoice has been issued yet"
          }
        />
        <SummaryStatCard
          label="Next renewal"
          value={
            payments.nextRenewalAt
              ? formatDate(payments.nextRenewalAt)
              : "Not scheduled"
          }
          hint={
            payments.nextRenewalAt
              ? "When Stripe will next attempt to bill"
              : "No active billing period on record"
          }
        />
      </div>

      {currencies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-gray-900">No payments yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Stripe has issued no invoices for this organization in any currency
            — there is nothing collected and nothing outstanding.
          </p>
        </div>
      ) : (
        currencies.map((entry) => {
          const code = entry.currency.toUpperCase();

          return (
            <div key={entry.currency} className="flex flex-col gap-3">
              {/* The currency is named even when there is only one: `$` alone does not
                  distinguish USD from CAD or AUD. */}
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {code}
              </p>
              <div className={GRID}>
                <SummaryStatCard
                  label={`Lifetime collected (${code})`}
                  value={formatInvoiceAmount(
                    entry.lifetimeCollectedCents,
                    entry.currency,
                  )}
                  hint={`across ${entry.paidCount.toLocaleString()} paid ${entry.paidCount === 1 ? "invoice" : "invoices"}`}
                />
                <SummaryStatCard
                  label={`Outstanding (${code})`}
                  value={formatInvoiceAmount(
                    entry.outstandingCents,
                    entry.currency,
                  )}
                  hint={`${entry.openCount.toLocaleString()} open · ${entry.failedCount.toLocaleString()} failed`}
                />
                <SummaryStatCard
                  label={`Invoices (${code})`}
                  value={entry.invoiceCount.toLocaleString()}
                  hint={`${entry.paidCount.toLocaleString()} paid · ${entry.openCount.toLocaleString()} open · ${entry.failedCount.toLocaleString()} failed · ${entry.voidCount.toLocaleString()} void`}
                />
              </div>
            </div>
          );
        })
      )}

      {currencies.length > 1 && (
        <p className="text-xs text-gray-400">
          Totals are reported per currency and are never combined — adding{" "}
          {currencies
            .map((entry) => entry.currency.toUpperCase())
            .join(" to ")}{" "}
          would produce a number that means nothing.
        </p>
      )}
    </section>
  );
};

export default OrgPaymentTiles;
