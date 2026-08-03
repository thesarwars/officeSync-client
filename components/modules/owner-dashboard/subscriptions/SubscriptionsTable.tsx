"use client";

import React from "react";
import Link from "next/link";
import type {
  BackOfficePlanInterval,
  BackOfficeSubscriptionRow,
} from "@/lib/api/backofficeApi";
import {
  formatDate,
  formatInvoiceAmount,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SubscriptionStatusPill from "../shared/SubscriptionStatusPill";
import { organizationDetailHref } from "../shared/routes";

interface SubscriptionsTableProps {
  rows: BackOfficeSubscriptionRow[];
  isLoading: boolean;
}

const GRID =
  "grid grid-cols-[1.8fr_1.1fr_1fr_0.8fr_1.1fr_1fr_0.7fr_1.6fr] gap-4";

const ROW_CHROME =
  "min-h-[64px] px-4 py-3 border-b border-gray-100 items-center";

/**
 * What this column must not be read as. The backend's own field comment is "List price per
 * month in cents — never invoiced revenue"; an operator reading it as MRR is the single
 * misreading this epic exists to prevent, so it is carried both on the header tooltip and as
 * a footnote rather than left in the API types where nobody on this screen will see it.
 */
const MONTHLY_CAVEAT =
  "Plan list price per month — not invoiced revenue. The backend zeroes this only for an organization with no subscription row at all, so a trial, an unpaid invoice, a discount, and a canceled or suspended subscription all still show the plan's full list price.";

const INTERVAL_LABELS: Record<BackOfficePlanInterval, string> = {
  month: "Monthly",
  year: "Yearly",
};

/**
 * `interval` is `plan_interval` on the wire, and the client's copy of that union is
 * hand-maintained — an interval added on the backend would index to `undefined` here and
 * render a silently blank cell, which reads as "no interval" rather than "unrecognised".
 */
const intervalLabel = (interval: BackOfficePlanInterval | null): string =>
  interval === null ? "—" : (INTERVAL_LABELS[interval] ?? interval);

/**
 * `displayName` and `payerEmail` are `NOT NULL` on the backend, so the degenerate value that
 * actually reaches here is `""`, not `null` — `??` would let it through and render a blank
 * line. Anything falsy is treated as absent.
 */
const orNull = (value: string | null): string | null => value || null;

const Avatar = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 text-white text-sm font-semibold shrink-0"
  >
    {name.charAt(0).toUpperCase()}
  </span>
);

const SkeletonRows = () => (
  <div>
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className={`${GRID} ${ROW_CHROME}`}>
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-gray-100 animate-pulse shrink-0" />
          <span className="h-4 w-32 rounded bg-gray-100 animate-pulse" />
        </div>
        <span className="h-4 w-20 rounded bg-gray-100 animate-pulse" />
        <span className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
        <span className="h-4 w-16 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-20 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-16 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-8 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-36 rounded bg-gray-100 animate-pulse" />
      </div>
    ))}
  </div>
);

const SubscriptionsTable = ({ rows, isLoading }: SubscriptionsTableProps) => (
  <>
    <div className="w-full overflow-x-auto">
      <div className="min-w-[1180px]">
        {/* Header */}
        <div
          className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950`}
        >
          <span>Organization</span>
          <span>Plan</span>
          <span>Status</span>
          <span>Interval</span>
          <span>Renews</span>
          <span title={MONTHLY_CAVEAT} className="cursor-help">
            Monthly<span className="text-gray-400">*</span>
          </span>
          <span>Members</span>
          <span>Payer</span>
        </div>

        {/* Body */}
        <div>
          {isLoading ? (
            <SkeletonRows />
          ) : rows.length === 0 ? (
            <div className="h-60 flex items-center justify-center">
              <p className="text-sm text-gray-500">
                No organizations match these filters
              </p>
            </div>
          ) : (
            rows.map((row) => (
              // A real <Link>, not a div with an onClick: a back-office operator opens rows
              // in background tabs by middle-clicking, and a click-handler row is neither
              // middle-clickable nor keyboard reachable.
              <Link
                key={row.tenantId}
                href={organizationDetailHref(row.tenantId)}
                className={`${GRID} ${ROW_CHROME} hover:bg-gray-50 transition-colors`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={row.workspaceName} />
                  <p
                    className="text-sm font-medium text-gray-900 truncate"
                    title={row.workspaceName}
                  >
                    {row.workspaceName}
                  </p>
                </div>

                <div className="min-w-0">
                  <p
                    className="text-sm text-gray-600 truncate"
                    title={row.planName}
                  >
                    {row.planName}
                  </p>
                  {row.hasLimitsOverride && (
                    <p className="text-xs text-amber-600">Custom limits</p>
                  )}
                </div>

                <span>
                  <SubscriptionStatusPill status={row.subscriptionStatus} />
                </span>

                <span className="text-sm text-gray-600">
                  {intervalLabel(row.interval)}
                </span>

                <div className="min-w-0">
                  <p className="text-sm text-gray-600">
                    {row.currentPeriodEnd
                      ? formatDate(row.currentPeriodEnd)
                      : "—"}
                  </p>
                  {row.cancelAtPeriodEnd && (
                    <p className="text-xs text-amber-600">Cancels</p>
                  )}
                </div>

                <span
                  className="text-sm font-medium text-gray-900"
                  title={MONTHLY_CAVEAT}
                >
                  {formatInvoiceAmount(
                    row.normalizedMonthlyAmountCents,
                    row.currency,
                  )}
                </span>

                <span
                  className="text-sm text-gray-600"
                  title={`${row.memberCount} members · ${row.guestCount} guests`}
                >
                  {row.memberCount}
                </span>

                <div className="min-w-0">
                  {orNull(row.payerName) || orNull(row.payerEmail) ? (
                    <>
                      <p className="text-sm text-gray-900 truncate">
                        {orNull(row.payerName) ?? "Unnamed owner"}
                      </p>
                      <p
                        className="text-xs text-gray-500 truncate"
                        title={orNull(row.payerEmail) ?? undefined}
                      >
                        {orNull(row.payerEmail) ?? "No email on record"}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">No payer on record</p>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>

    {/* Outside the horizontal scroll container on purpose: a footnote that only reads in full
        after scrolling 1180px sideways is a footnote nobody reads. */}
    {!isLoading && rows.length > 0 && (
      <p className="px-4 pb-3 text-xs text-gray-400">* {MONTHLY_CAVEAT}</p>
    )}
  </>
);

export default SubscriptionsTable;
