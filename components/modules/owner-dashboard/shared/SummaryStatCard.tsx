import React from "react";

/**
 * `critical` is for a figure that is itself the alarm — STORY-036's "failures in the last
 * 24h", where a non-zero value is the whole reason the billing-event monitor exists. It is a
 * tint over the same card, not a second card component, so the strip stays one visual row.
 *
 * Deliberately not derived inside this component from `value > 0`: "0 open incidents" is good
 * news on one screen and "0 organizations" is bad news on another, and only the caller knows
 * which. Every existing call site omits the prop and renders exactly as before.
 */
export type SummaryStatCardTone = "default" | "critical";

interface ToneChrome {
  card: string;
  label: string;
  value: string;
  hint: string;
}

const TONE_CHROME: Record<SummaryStatCardTone, ToneChrome> = {
  default: {
    card: "bg-white border-gray-200",
    label: "text-gray-500",
    value: "text-gray-950",
    hint: "text-gray-400",
  },
  critical: {
    card: "bg-red-50 border-red-200",
    label: "text-red-700",
    value: "text-red-700",
    hint: "text-red-600",
  },
};

interface SummaryStatCardProps {
  label: string;
  value: string;
  /**
   * Plain qualifying text, e.g. "Past due or suspended". Never a trend: see below for why
   * this card has no trend badge at all.
   */
  hint?: string;
  tone?: SummaryStatCardTone;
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
const SummaryStatCard = ({
  label,
  value,
  hint,
  tone = "default",
}: SummaryStatCardProps) => {
  const chrome = TONE_CHROME[tone];

  return (
    <div className={`${chrome.card} rounded-2xl border p-5`}>
      <p className={`text-sm ${chrome.label}`}>{label}</p>
      <p className={`mt-2 text-2xl font-bold ${chrome.value}`}>{value}</p>
      {hint ? <p className={`mt-3 text-xs ${chrome.hint}`}>{hint}</p> : null}
    </div>
  );
};

/** Placeholder with the same chrome and height, so the strip does not jump on load. */
export const SummaryStatCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-200 p-5">
    <div className="h-4 w-24 rounded bg-gray-100 animate-pulse" />
    <div className="mt-3 h-7 w-16 rounded bg-gray-100 animate-pulse" />
    <div className="mt-4 h-3 w-20 rounded bg-gray-50 animate-pulse" />
  </div>
);

export default SummaryStatCard;
