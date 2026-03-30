import React, { memo, useEffect, useRef, useContext } from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { GanttScrollContext, GanttScrollState } from "../context/GanttScrollContext";

interface GanttGridProps {
  timelineDates: Date[];
}

const GanttGrid = ({ timelineDates }: GanttGridProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollCtx = useContext(GanttScrollContext);

  // ─── FIX 4b: DOM-based grid positioning — zero React re-renders on scroll ──
  useEffect(() => {
    if (!scrollCtx) return;
    const totalWidth = timelineDates.length * COLUMN_WIDTH;

    const applyScroll = ({ scrollLeft, viewportWidth }: GanttScrollState) => {
      const el = containerRef.current;
      if (!el) return;
      const width = viewportWidth + COLUMN_WIDTH * 2;
      const clampedScrollLeft = Math.min(scrollLeft, Math.max(0, totalWidth - viewportWidth));

      // Direct DOM writes — no React setState → no re-renders
      el.style.left = `${clampedScrollLeft}px`;
      el.style.width = `${width}px`;
      el.style.backgroundPositionX = [
        `-${clampedScrollLeft % COLUMN_WIDTH}px`,
        `-${clampedScrollLeft % (2 * COLUMN_WIDTH)}px`,
      ].join(",");
    };

    applyScroll(scrollCtx.getState());
    return scrollCtx.subscribe(applyScroll);
  }, [scrollCtx, timelineDates.length]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-y-0 pointer-events-none"
      style={{
        willChange: "transform",
        backgroundImage: [
          `linear-gradient(to right, #e5e7eb 1px, transparent 1px)`,
          `repeating-linear-gradient(to right, #fbfbfb 0px, #fbfbfb ${COLUMN_WIDTH}px, #ffffff ${COLUMN_WIDTH}px, #ffffff ${2 * COLUMN_WIDTH}px)`,
        ].join(","),
        backgroundSize: [
          `${COLUMN_WIDTH}px 100%`,
          `${2 * COLUMN_WIDTH}px 100%`,
        ].join(","),
      }}
    />
  );
};

export default memo(GanttGrid);
