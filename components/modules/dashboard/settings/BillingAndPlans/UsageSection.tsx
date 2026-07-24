"use client";

import React from "react";
import { toast } from "sonner";
import { useGetSubscriptionQuery, useGetUsageQuery, type PlanLimits } from "@/lib/api/billingApi";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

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

/**
 * Plan + usage panel (EPIC-03, STORY-022). Real plan, usage meters, and enabled
 * features from the billing endpoints. The owner sees an Upgrade CTA (checkout
 * lands in EPIC-04); non-owners see it read-only.
 */
const UsageSection = () => {
  const { isOwner } = useRole();
  const { data: sub, isLoading: subLoading } = useGetSubscriptionQuery();
  const { data: usage, isLoading: usageLoading } = useGetUsageQuery();

  if (subLoading || usageLoading || !sub || !usage) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-center h-40">
        <LoadingSpinner />
      </div>
    );
  }

  const { limits } = usage;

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
              ? toast.info("Plan checkout is coming soon.")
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
        {/* Guests are capped per project (maxGuestsPerProject); the meter shows the
            workspace total, blocked (limit 0) when the plan disables guests. */}
        <Meter label="Guests" used={usage.usage.guests} limit={limits.guestsEnabled ? null : 0} />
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
    </div>
  );
};

export default UsageSection;
