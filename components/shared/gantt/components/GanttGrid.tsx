import React from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttGridProps {
  timelineDates: Date[];
}

const GanttGrid = ({ timelineDates }: GanttGridProps) => {
  //console.log("🎨 [Render] GanttGrid");
  const width = timelineDates.length * COLUMN_WIDTH;
  
  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{ 
        width: `${width}px`,
        backgroundImage: `
          repeating-linear-gradient(
            to right,
            transparent,
            transparent ${COLUMN_WIDTH - 1}px,
            rgba(229, 231, 235, 0.3) ${COLUMN_WIDTH - 1}px,
            rgba(229, 231, 235, 0.3) ${COLUMN_WIDTH}px
          ),
          repeating-linear-gradient(
            to right,
            #ffffff 0px,
            #ffffff ${COLUMN_WIDTH}px,
            #f9fafb 44px,
            #f9fafb ${COLUMN_WIDTH * 2}px
          )
        `,
        backgroundSize: `${COLUMN_WIDTH}px 100%, ${COLUMN_WIDTH * 2}px 100%`
      }}
    />
  );
};

export default React.memo(GanttGrid);
