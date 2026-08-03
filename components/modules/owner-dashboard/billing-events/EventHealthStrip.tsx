"use client";

import React from "react";
import type { BackOfficeEventsSummary } from "@/lib/api/backofficeApi";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import SummaryStatCard, {
  SummaryStatCardSkeleton,
} from "../shared/SummaryStatCard";
import QueryErrorState from "../shared/QueryErrorState";
import { formatClockTime, formatRelativeTime } from "./eventFormatting";

interface EventHealthStripProps {
  summary: BackOfficeEventsSummary | undefined;
  isLoading: boolean;
  /**
   * A read is in flight while `summary` still holds the previous payload — RTK Query retains
   * `data` across a refetch, so the strip is dimmed rather than blanked and never claims to
   * be current while it is not.
   */
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

const GRID = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4";

/**
 * "Is billing sync healthy?" in four figures.
 *
 * `GET …/events/summary` takes **no filter parameters at all**, so every number here
 * describes the whole platform while the feed below it is narrowed. That is stated in the
 * footnote rather than left implied: an operator who filters to one organization and then
 * reads "3 failures in the last 24h" off this strip would attribute all three to that
 * organization. The strip and the feed are two independently-resolving reads and this file
 * never quotes one against the other.
 *
 * `StatCard` from `owner-dashaboard/` is deliberately not reused: it requires a `change`
 * trend percentage, and this summary carries no period-over-period data — inventing one is
 * exactly the fabricated figure EPIC-06 exists to remove.
 */
const EventHealthStrip = ({
  summary,
  isLoading,
  isFetching,
  isError,
  onRetry,
}: EventHealthStripProps) => {
  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200">
        <QueryErrorState
          title="Could not load the event health summary."
          description="The failure counts are unavailable. The event feed below is loaded separately and may still be showing — a missing summary is not evidence that billing sync is healthy."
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

  const { failuresLast24h, failuresLast7d, lastEventAt, totalEvents } = summary;

  // The signal the whole page exists for. Zero is the healthy reading and stays neutral;
  // anything above it turns the card red, so a failed payment is noticeable at a glance
  // rather than found by chance.
  const hasRecentFailures = failuresLast24h > 0;

  // `lastEventAt: null` means no event has *ever* been recorded — a different statement from
  // "the last one was a moment ago", and the one an operator most needs not to misread.
  const relative = lastEventAt === null ? null : formatRelativeTime(lastEventAt);
  const clock = lastEventAt === null ? null : formatClockTime(lastEventAt);

  const lastEventValue =
    lastEventAt === null
      ? "Never"
      : // A timestamp moment cannot parse still renders something truthful rather than the
        // string "Invalid date" dressed up as a time.
        (relative ?? "Unrecognised timestamp");

  const lastEventHint =
    lastEventAt === null
      ? "No events received yet"
      : relative === null
        ? "The stored timestamp could not be read"
        : `${formatDate(lastEventAt)}${clock === null ? "" : ` at ${clock}`}`;

  const isStale = isFetching && !isLoading;

  return (
    <div
      aria-busy={isFetching}
      className={`flex flex-col gap-3 ${isStale ? "opacity-60 transition-opacity" : ""}`}
    >
      <div className={GRID}>
        <SummaryStatCard
          label="Failures — last 24h"
          value={failuresLast24h.toLocaleString()}
          hint={
            hasRecentFailures
              ? "Needs attention — filter the feed to failures only"
              : "No failed billing events in the last 24 hours"
          }
          tone={hasRecentFailures ? "critical" : "default"}
        />
        <SummaryStatCard
          label="Failures — last 7d"
          value={failuresLast7d.toLocaleString()}
          hint="Rolling seven-day window"
        />
        <SummaryStatCard
          label="Events on record"
          value={totalEvents.toLocaleString()}
          hint="Every tenant-resolved event stored"
        />
        <SummaryStatCard
          label="Last event received"
          value={lastEventValue}
          hint={lastEventHint}
        />
      </div>

      <p className="text-xs text-gray-400">
        These four figures cover the whole platform and are{" "}
        <strong>not narrowed by the filters below</strong> — the summary endpoint takes
        no filter parameters.
      </p>
    </div>
  );
};

export default EventHealthStrip;
