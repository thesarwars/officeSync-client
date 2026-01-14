import React from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttGridProps {
  timelineDates: Date[];
}

const GanttGrid: React.FC<GanttGridProps> = ({ timelineDates }) => {
  return (
    <div 
      className="absolute inset-0 flex pointer-events-none"
      style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}
    >
      {timelineDates.map((date, i) => (
        <div 
          key={i} 
          className={`w-[44px] h-full border-r border-gray-50/50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/20"}`} 
        />
      ))}
    </div>
  );
};

export default React.memo(GanttGrid);
