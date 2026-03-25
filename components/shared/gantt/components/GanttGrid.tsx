import React, { memo } from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttGridProps {
  timelineDates: Date[];
  scrollLeft:    number;
  viewportWidth: number;
}

const GanttGrid = ({ timelineDates, scrollLeft, viewportWidth }: GanttGridProps) => {
  const width = viewportWidth + (COLUMN_WIDTH * 2);
  const totalWidth = timelineDates.length * COLUMN_WIDTH;
  const clampedScrollLeft = Math.min(scrollLeft, Math.max(0, totalWidth - viewportWidth));

  return (
    <div 
      className="absolute inset-y-0 pointer-events-none"
      style={{ 
        left:            `${clampedScrollLeft}px`,
        width:           `${width}px`,
        willChange:      "transform",
        backgroundImage: [
          `linear-gradient(to right, #e5e7eb 1px, transparent 1px)`,
          `repeating-linear-gradient(to right, #fbfbfb 0px, #fbfbfb ${COLUMN_WIDTH}px, #ffffff ${COLUMN_WIDTH}px, #ffffff ${2 * COLUMN_WIDTH}px)`
        ].join(","),
        backgroundSize: [
          `${COLUMN_WIDTH}px 100%`,
          `${2 * COLUMN_WIDTH}px 100%`
        ].join(","),
        backgroundPositionX: [
          `-${clampedScrollLeft % COLUMN_WIDTH}px`,
          `-${clampedScrollLeft % (2 * COLUMN_WIDTH)}px`
        ].join(",")
      }}
    />
  );
};

export default memo(GanttGrid);
