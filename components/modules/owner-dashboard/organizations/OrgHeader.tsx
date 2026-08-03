"use client";

import React from "react";
import { TriangleAlert } from "lucide-react";
import type {
  BackOfficeOrganizationSubscription,
  BackOfficeOrganizationSummary,
  BackOfficePlanInterval,
  BackOfficeTenantStatus,
} from "@/lib/api/backofficeApi";
import {
  formatDate,
  getPlanPresentation,
  type PlanBadgeTone,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SubscriptionStatusPill from "../shared/SubscriptionStatusPill";

interface TenantStatusPresentation {
  label: string;
  chip: string;
}

/**
 * Keyed by the whole `BackOfficeTenantStatus` union, with a runtime fallback below — the same
 * two-layer contract `SubscriptionStatusPill` documents.
 *
 * Note "Cancelled" with two Ls. The `tenant_status` pg enum spells it British while
 * `subscription_status` spells its own value American, and `backofficeApi.ts` warns that the
 * asymmetry must not be normalised. So this screen really does show a "Cancelled" tenant next
 * to a "Canceled" subscription; correcting either would break a filter value against a column.
 */
const TENANT_STATUS_PRESENTATION: Record<
  BackOfficeTenantStatus,
  TenantStatusPresentation
> = {
  onboarding: { label: "Onboarding", chip: "bg-blue-50 text-blue-600" },
  trial: { label: "Trial", chip: "bg-indigo-50 text-indigo-600" },
  active: { label: "Active", chip: "bg-green-50 text-green-600" },
  cancelled: { label: "Cancelled", chip: "bg-gray-100 text-gray-600" },
  suspended: { label: "Suspended", chip: "bg-red-50 text-red-600" },
};

const tenantStatusPresentation = (
  status: string,
): TenantStatusPresentation =>
  TENANT_STATUS_PRESENTATION[status as BackOfficeTenantStatus] ?? {
    label: status,
    chip: "bg-gray-100 text-gray-600",
  };

/**
 * `getPlanPresentation` falls back to a `"free"` tone for a plan code it does not know, so
 * this map only ever has to be total over `PlanBadgeTone` — no runtime fallback needed here.
 */
const PLAN_TONE_CHIP: Record<PlanBadgeTone, string> = {
  free: "bg-purple-50 text-purple-600",
  pro: "bg-blue-50 text-blue-600",
  business: "bg-emerald-50 text-emerald-600",
  advance: "bg-amber-50 text-amber-600",
};

const INTERVAL_LABELS: Record<BackOfficePlanInterval, string> = {
  month: "Billed monthly",
  year: "Billed yearly",
};

/**
 * The renewal sentence, which is the one line on this header an operator reads first.
 *
 * Each branch says exactly one thing, and the "no date" branches say so rather than falling
 * back to a blank or to today: a subscription row with a null `currentPeriodEnd` is a real
 * state (a trial that never converted, a Stripe record that never synced), and rendering
 * nothing there reads as "renews — " with the date still loading.
 */
const renewalLine = (
  subscription: BackOfficeOrganizationSubscription,
): string => {
  // The backend's synthetic status for a tenant with no `subscriptions` row at all. There is
  // no period to renew, so neither "Renews" nor "Cancels" would be true.
  if (subscription.status === "none") {
    return "Free — no subscription record";
  }
  // Still active, but scheduled to stop at the end of the paid period.
  if (subscription.cancelAtPeriodEnd) {
    return subscription.currentPeriodEnd
      ? `Cancels ${formatDate(subscription.currentPeriodEnd)}`
      : "Cancels at the end of the current period";
  }
  // Terminal, and NOT covered by the branch above: an immediate cancellation (and Stripe's
  // `unpaid` / `incomplete_expired`, which the webhook also maps to `canceled`) leaves
  // `cancelAtPeriodEnd` false while `currentPeriodEnd` keeps its last value. Falling through
  // to the "Renews" branch would announce a future billing date for a subscription that will
  // never bill again — and `resolveNextRenewalAt` nulls `nextRenewalAt` for exactly this
  // status, so the header would also contradict the Next-renewal tile on the same payload.
  if (subscription.status === "canceled") {
    return subscription.currentPeriodEnd
      ? `Canceled — access ended ${formatDate(subscription.currentPeriodEnd)}`
      : "Canceled";
  }
  if (subscription.currentPeriodEnd) {
    return `Renews ${formatDate(subscription.currentPeriodEnd)}`;
  }
  return "No renewal date on record";
};

const Chip = ({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
  >
    {children}
  </span>
);

const OrgHeaderSkeleton = () => (
  <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
    <div className="h-7 w-64 rounded bg-gray-100 animate-pulse" />
    <div className="mt-3 flex flex-wrap gap-2">
      <span className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
      <span className="h-6 w-24 rounded-full bg-gray-100 animate-pulse" />
      <span className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
    </div>
    <div className="mt-4 h-4 w-48 rounded bg-gray-100 animate-pulse" />
    <div className="mt-3 h-3 w-80 rounded bg-gray-50 animate-pulse" />
  </section>
);

interface OrgHeaderProps {
  organization: BackOfficeOrganizationSummary | undefined;
  subscription: BackOfficeOrganizationSubscription | undefined;
  /** No payload has landed yet — render the skeleton rather than a half-empty header. */
  isLoading: boolean;
}

const OrgHeader = ({
  organization,
  subscription,
  isLoading,
}: OrgHeaderProps) => {
  if (isLoading || !organization || !subscription) {
    return <OrgHeaderSkeleton />;
  }

  const tenantStatus = tenantStatusPresentation(organization.status);
  const plan = getPlanPresentation(subscription.planCode);
  const isDeleted = organization.deletedAt !== null;

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
      {isDeleted && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <TriangleAlert
            aria-hidden="true"
            className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
          />
          <p className="text-sm text-red-800">
            <strong>This organization was deleted</strong>
            {organization.deletedAt
              ? ` on ${formatDate(organization.deletedAt)}`
              : ""}
            . Its billing history is kept for reference; nothing below describes
            a live workspace.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1
            className={`text-xl font-semibold ${isDeleted ? "text-gray-500 line-through" : "text-gray-900"}`}
          >
            {/* `name` is NOT NULL on the backend, so the degenerate value that reaches here is
                `""` — which would render an untitled heading rather than a missing one. */}
            {organization.name || "Unnamed organization"}
          </h1>
          <Chip className={tenantStatus.chip}>{tenantStatus.label}</Chip>
          <Chip className={PLAN_TONE_CHIP[plan.tone]}>
            {subscription.planName || subscription.planCode || "Unknown plan"}
          </Chip>
          <SubscriptionStatusPill status={subscription.status} />
          {subscription.hasLimitsOverride && (
            <Chip className="bg-amber-50 text-amber-600">Custom limits</Chip>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
          <span className="font-medium">{renewalLine(subscription)}</span>
          {subscription.interval && (
            <span className="text-gray-500">
              {INTERVAL_LABELS[subscription.interval] ?? subscription.interval}
            </span>
          )}
          {subscription.status === "trial" && subscription.trialEnd && (
            <span className="text-gray-500">
              Trial ends {formatDate(subscription.trialEnd)}
            </span>
          )}
          {subscription.currentPeriodStart && (
            <span className="text-gray-500">
              Period started {formatDate(subscription.currentPeriodStart)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span>Created {formatDate(organization.createdAt)}</span>
          <span>
            {organization.memberCount.toLocaleString()} members ·{" "}
            {organization.guestCount.toLocaleString()} guests ·{" "}
            {organization.projectCount.toLocaleString()} projects
          </span>
          <span>
            {organization.onboarded
              ? organization.onboardedAt
                ? `Onboarded ${formatDate(organization.onboardedAt)}`
                : "Onboarded"
              : "Onboarding not finished"}
          </span>
          {organization.companyType && <span>{organization.companyType}</span>}
          {organization.teamSize && <span>{organization.teamSize}</span>}
        </div>
      </div>
    </section>
  );
};

export default OrgHeader;
