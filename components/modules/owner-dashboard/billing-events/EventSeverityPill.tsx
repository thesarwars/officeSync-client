import React from "react";
import type { BackOfficeEventSeverity } from "@/lib/api/backofficeApi";

interface SeverityPresentation {
  label: string;
  /** Chip background + text colour. */
  chip: string;
  /** Leading dot colour. */
  dot: string;
}

/**
 * Keyed by the whole `BackOfficeEventSeverity` union, so adding a member to it in
 * `backofficeApi.ts` stops this file compiling until the severity has a presentation.
 *
 * That is a guarantee about the *union*, not about the wire: the union is hand-maintained
 * here in the client while the value is derived by the backend's event mapper, and the two
 * deploy separately. Hence `presentationFor` below — the same two-layer contract
 * `shared/SubscriptionStatusPill` documents, and the same shape (dot + rounded chip) and
 * colour ramp, so a red "Error" here reads the same as a red "Suspended" on the
 * subscriptions screen. No new palette.
 */
const SEVERITY_PRESENTATION: Record<
  BackOfficeEventSeverity,
  SeverityPresentation
> = {
  error: {
    label: "Error",
    chip: "bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
  warning: {
    label: "Warning",
    chip: "bg-amber-50 text-amber-600",
    dot: "bg-amber-500",
  },
  info: {
    label: "Info",
    chip: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
};

/**
 * The presentation for a severity that arrived over the wire, which is `string` no matter
 * what the union says. An unrecognised value renders as a neutral pill carrying the raw text
 * — recoverable, and honest about the fact that this screen has no styling for it. Indexing
 * the `Record` directly would hand `undefined` to the template literal below and throw,
 * taking down the whole feed over one unknown cell.
 */
const presentationFor = (severity: string): SeverityPresentation =>
  SEVERITY_PRESENTATION[severity as BackOfficeEventSeverity] ?? {
    label: severity,
    chip: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  };

/** The pill's own label, so prose and the pill cannot disagree on wording. */
export const eventSeverityLabel = (severity: string): string =>
  presentationFor(severity).label;

const EventSeverityPill = ({ severity }: { severity: string }) => {
  const presentation = presentationFor(severity);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${presentation.chip}`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${presentation.dot}`}
      />
      {presentation.label}
    </span>
  );
};

export default EventSeverityPill;
