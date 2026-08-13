"use client";

import React from "react";
import Link from "next/link";
import type { BackOfficeSubscriptionRow } from "@/lib/api/backofficeApi";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SubscriptionStatusPill from "../shared/SubscriptionStatusPill";
import { organizationDetailHref } from "../shared/routes";

interface UsersTableProps {
  /**
   * One row per organization payer, straight off
   * `GET /back-office/billing/subscriptions` — the same rows `/backOffice/subscriptions`
   * renders, projected onto this screen's five columns. The `OwnerUser` fixture type this
   * table once used has been deleted along with the mock data it described.
   */
  rows: BackOfficeSubscriptionRow[];
  isLoading: boolean;
  /**
   * Owned by the page, not fixed here: under the Paid sub-filter an empty table can mean
   * "this page held only Free organizations", which is a different fact from "nothing matches
   * these filters" and would send an operator looking for a bug that is not there.
   */
  emptyMessage: string;
}

const GRID = "grid grid-cols-[2fr_1.3fr_1.1fr_0.9fr_1fr] gap-4";

const ROW_CHROME =
  "min-h-[64px] px-4 py-3 border-b border-gray-100 items-center";

/**
 * `displayName` and `payerEmail` are `NOT NULL` on the backend, so the degenerate value that
 * reaches here is `""`, not `null` — `??` would let it through and render a blank name line
 * and an avatar with no initial. Anything falsy is treated as absent.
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
          <span className="h-4 w-40 rounded bg-gray-100 animate-pulse" />
        </div>
        <span className="h-4 w-28 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-20 rounded bg-gray-100 animate-pulse" />
        <span className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
        <span className="h-4 w-24 rounded bg-gray-100 animate-pulse" />
      </div>
    ))}
  </div>
);

const UsersTable = ({ rows, isLoading, emptyMessage }: UsersTableProps) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[820px]">
        {/* Header */}
        <div
          className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950`}
        >
          <span>User</span>
          <span>Workspace</span>
          <span>Plan</span>
          <span>Status</span>
          {/* Was "Joined" while this table read `mockUsers.joinedAt`, a per-user field. The
              overview API carries no user-level join date; `createdAt` on these rows is
              `tenants.created_at`. Keeping the old header would have put a workspace date
              under a column an operator reads as "when this person signed up". */}
          <span title="When the workspace was created">Workspace created</span>
        </div>

        {/* Body */}
        <div>
          {isLoading ? (
            <SkeletonRows />
          ) : rows.length === 0 ? (
            <div className="h-60 flex items-center justify-center">
              <p className="text-sm text-gray-500">{emptyMessage}</p>
            </div>
          ) : (
            rows.map((row) => {
              // A workspace can outlive its owner row (`payerMissing` on the detail read), so
              // every one of these can be null. Falling back to the workspace name keeps the
              // avatar and the row identifiable instead of rendering a blank initial.
              const displayName =
                orNull(row.payerName) ??
                orNull(row.payerEmail) ??
                row.workspaceName;

              return (
                // A real <Link>, not an onClick handler: operators middle-click rows into new
                // tabs, and a click-handler row is not keyboard reachable.
                <Link
                  key={row.tenantId}
                  href={organizationDetailHref(row.tenantId)}
                  className={`${GRID} ${ROW_CHROME} hover:bg-gray-50 transition-colors`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={displayName} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {orNull(row.payerName) ?? "Unnamed owner"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {orNull(row.payerEmail) ?? "No payer on record"}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-sm text-gray-600 truncate"
                    title={row.workspaceName}
                  >
                    {row.workspaceName}
                  </span>
                  <span className="text-sm text-gray-600 truncate">
                    {row.planName}
                  </span>
                  <span>
                    <SubscriptionStatusPill status={row.subscriptionStatus} />
                  </span>
                  <span className="text-sm text-gray-600">
                    {formatDate(row.createdAt)}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersTable;
