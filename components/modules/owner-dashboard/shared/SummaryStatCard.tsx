import React from "react";

interface SummaryStatCardProps {
  label: string;
  value: string;
  /**
   * Plain qualifying text, e.g. "Past due or suspended". Never a trend: see below for why
   * this card has no trend badge at all.
   */
  hint?: string;
}

/**
 * Sibling of `owner-dashaboard/StatCard`, deliberately without its green/red trend badge.
 *
 * `GET /back-office/billing/subscriptions/summary` returns counts for the current
 * population and no period-over-period data whatsoever — there is no previous period to
 * compare against. Reusing `StatCard` would mean inventing a `change` percentage to satisfy
 * its prop type, which is exactly the fabricated-figure problem this epic exists to remove.
 * `StatCard` stays as it is; the fixture-backed dashboard still renders real trend values
 * for its mock data.
 */
const SummaryStatCard = ({ label, value, hint }: SummaryStatCardProps) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-bold text-gray-950">{value}</p>
    {hint ? <p className="mt-3 text-xs text-gray-400">{hint}</p> : null}
  </div>
);

/** Placeholder with the same chrome and height, so the strip does not jump on load. */
export const SummaryStatCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-200 p-5">
    <div className="h-4 w-24 rounded bg-gray-100 animate-pulse" />
    <div className="mt-3 h-7 w-16 rounded bg-gray-100 animate-pulse" />
    <div className="mt-4 h-3 w-20 rounded bg-gray-50 animate-pulse" />
  </div>
);

export default SummaryStatCard;
