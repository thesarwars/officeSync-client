import React from "react";
import { TimelineMonth } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttHeaderProps {
  timelineDates: Date[];
  timelineMonths: TimelineMonth[];
  headerScrollRef: React.RefObject<HTMLDivElement | null>;
}

const GanttHeader: React.FC<GanttHeaderProps> = ({
  timelineDates,
  timelineMonths,
  headerScrollRef,
}) => {
  return (
    <div 
      ref={headerScrollRef}
      className="flex flex-col border-b border-gray-200 sticky top-0 bg-white z-30 overflow-hidden" 
    >
      <div className="h-[30px] flex border-b border-gray-100" style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}>
        {timelineMonths.map((m, i) => (
          <div 
            key={i} 
            className="flex items-center justify-center border-r border-gray-100 text-[12px] font-semibold text-gray-700 bg-white"
            style={{ width: `${m.daysCount * COLUMN_WIDTH}px`, minWidth: `${m.daysCount * COLUMN_WIDTH}px` }}
          >
            <span className="truncate px-1">{m.label}</span>
          </div>
        ))}
      </div>
      <div className="h-[30px] flex" style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}>
        {timelineDates.map((date, i) => {
          const isToday = new Date().toDateString() === date.toDateString();
          return (
            <div 
              key={i} 
              className={`flex-shrink-0 w-[44px] flex items-center justify-center text-[10px] font-medium border-r border-gray-50 ${isToday ? "bg-blue-50 text-blue-600" : "text-gray-500"}`}
            >
              {date.getDate().toString().padStart(2, '0')}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(GanttHeader);
