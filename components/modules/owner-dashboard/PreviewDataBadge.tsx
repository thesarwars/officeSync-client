import React from "react";
import { TriangleAlert } from "lucide-react";

// Several back-office panels still render hardcoded fixtures from ../data/mock*.
// The PRD says to hide those numbers rather than delete them, so this badge sits
// next to every one of them — an operator must never read a fixture as a real
// platform figure. Per-panel rather than once per page: a single header badge is
// scrolled past, and the panel still on screen then reads as live.
const PreviewDataBadge = () => (
  <span
    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-200 bg-amber-50 text-xs font-medium text-amber-700 whitespace-nowrap"
  >
    <TriangleAlert className="w-3.5 h-3.5 shrink-0" />
    Preview data — not live
  </span>
);

export default PreviewDataBadge;
