import React from "react";
import { TimelineMonth } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttHeaderProps {
  timelineDates: Date[];
  timelineMonths: TimelineMonth[];
  headerScrollRef: React.RefObject<HTMLDivElement | null>;
  scrollLeft: number;
  viewportWidth: number;
}

const GanttHeader = ({
  timelineDates,
  timelineMonths,
  headerScrollRef,
  scrollLeft,
  viewportWidth,
}: GanttHeaderProps) => {
  //console.log("🎨 [Render] GanttHeader");
  const visibleRangeStart = Math.max(0, Math.floor(scrollLeft / COLUMN_WIDTH) - 2);
  const visibleRangeEnd = Math.ceil((scrollLeft + viewportWidth) / COLUMN_WIDTH) + 2;

  const visibleDates = timelineDates.slice(visibleRangeStart, visibleRangeEnd);
  
  // Calculate month visibility using useMemo to avoid reassignment during render
  const { visibleMonths, monthOffset } = React.useMemo(() => {
    // Use reduce to calculate positions and filter months without reassignment
    const monthsWithPositions = timelineMonths.reduce((acc, m) => {
      const monthStart = acc.currentPos;
      const monthEnd = acc.currentPos + m.daysCount * COLUMN_WIDTH;
      
      if (monthEnd > scrollLeft && monthStart < scrollLeft + viewportWidth) {
        acc.visible.push(m);
        if (acc.visible.length === 1) {
          acc.firstMonthOffset = monthStart;
        }
      }
      
      acc.currentPos = monthEnd;
      return acc;
    }, { visible: [] as typeof timelineMonths, currentPos: 0, firstMonthOffset: 0 });

    return { 
      visibleMonths: monthsWithPositions.visible, 
      monthOffset: monthsWithPositions.firstMonthOffset 
    };
  }, [timelineMonths, scrollLeft, viewportWidth]);

  return (
    <div 
      ref={headerScrollRef}
      className="flex flex-col border-b border-gray-200 sticky top-0 bg-white z-30 overflow-hidden" 
    >
      <div className="h-[30px] relative border-b border-gray-100" style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}>
        <div 
          className="flex absolute inset-y-0"
          style={{ transform: `translateX(${monthOffset}px)` }}
        >
          {visibleMonths.map((m, i) => (
            <div 
              key={`${m.label}-${i}`} 
              className="flex items-center justify-center border-r border-gray-100 text-[12px] font-semibold text-gray-700 bg-white"
              style={{ width: `${m.daysCount * COLUMN_WIDTH}px`, minWidth: `${m.daysCount * COLUMN_WIDTH}px` }}
            >
              <span className="truncate px-1">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="h-[30px] relative" style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}>
        <div 
          className="flex absolute inset-y-0"
          style={{ transform: `translateX(${visibleRangeStart * COLUMN_WIDTH}px)` }}
        >
          {visibleDates.map((date, i) => {
            const isToday = new Date().toDateString() === date.toDateString();
            return (
              <div 
                key={visibleRangeStart + i} 
                className={`flex-shrink-0 w-[44px] flex items-center justify-center text-[10px] font-medium border-r border-gray-50 ${isToday ? "bg-blue-50 text-blue-600" : "text-gray-500"}`}
              >
                {date.getDate().toString().padStart(2, '0')}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default React.memo(GanttHeader);
