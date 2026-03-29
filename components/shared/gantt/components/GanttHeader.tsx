import React, { useMemo, memo } from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttHeaderProps {
  timelineDates: Date[];
  headerScrollRef: React.RefObject<HTMLDivElement | null>;
  scrollLeft: number;
  viewportWidth: number;
}

const OVERSCAN_COLUMNS = 10;

const GanttHeader = ({
  timelineDates,
  headerScrollRef,
  scrollLeft,
  viewportWidth,
}: GanttHeaderProps) => {
  // console.log("GanttHeader Rendering")

  const startIndex = Math.max(0, Math.floor(scrollLeft / COLUMN_WIDTH) - OVERSCAN_COLUMNS);
  const endIndex   = Math.min(timelineDates.length, Math.ceil((scrollLeft + viewportWidth) / COLUMN_WIDTH) + OVERSCAN_COLUMNS);

  const visibleDates = useMemo(() => timelineDates.slice(startIndex, endIndex), [timelineDates, startIndex, endIndex]);

  const visibleMonths = useMemo(() => {
    const result: { label: string; daysCount: number; offset: number }[] = [];
    
    // Calculate labels every 7 days (weekly) to ensure constant visibility
    const firstWeekStart = Math.floor(startIndex / 7) * 7;
    
    for (let i = firstWeekStart; i < endIndex; i += 7) {
      if (i < 0) continue;
      const date = timelineDates[i];
      if (!date) continue;

      const label = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
      
      result.push({
        label,
        daysCount: 7,
        offset: i * COLUMN_WIDTH
      });
    }
    return result;
  }, [timelineDates, startIndex, endIndex]);

  const todayTs = useMemo(() => new Date().setHours(0, 0, 0, 0), []);

  return (
    <div 
      ref={headerScrollRef}
      className="flex flex-col border-b border-gray-100 bg-white sticky top-0 z-40 select-none overflow-hidden"
    >
      <div 
        style={{ 
          width:      `${viewportWidth + (COLUMN_WIDTH * 2)}px`, 
          position:   'relative',
          left:       `${scrollLeft}px`,
          willChange: 'transform'
        }}
      >
        {/* Months Row */}
        <div className="flex bg-gray-50/50 h-[32px] relative border-b border-gray-100/50">
          {visibleMonths.map((month, idx) => (
            <div
              key={`${month.label}-${idx}`}
              className="absolute h-full flex items-center px-4 border-r border-gray-100/50"
              style={{
                left:  `${month.offset - scrollLeft}px`,
                width: `${month.daysCount * COLUMN_WIDTH}px`
              }}
            >
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider truncate">
                {month.label}
              </span>
            </div>
          ))}
        </div>

        {/* Days Row */}
        <div className="flex h-[36px] relative overflow-hidden">
          <div 
            className="flex absolute inset-y-0"
            style={{ left: `${(startIndex * COLUMN_WIDTH) - scrollLeft}px` }}
          >
            {visibleDates.map((date, idx) => {
              const dow = date.getDay();
              const isWeekend = dow === 0 || dow === 6;
              const dateTs = date.getTime();
              const isToday = dateTs === todayTs;

              return (
                <div
                  key={`${startIndex + idx}-${dateTs}`}
                  className={[
                    "flex-none flex flex-col items-center justify-center border-r border-gray-50/80",
                    isWeekend ? "bg-gray-50/40" : "",
                    isToday   ? "bg-blue-50/50" : "",
                  ].join(" ")}
                  style={{ width: `${COLUMN_WIDTH}px` }}
                >
                  <span className={`text-[10px] text-center w-full uppercase ${isToday ? "text-blue-600 font-black" : "text-gray-400 font-bold"}`}>
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][dow]}
                  </span>
                  <span className={`text-[12px] text-center w-full ${isToday ? "text-blue-600 font-black" : "text-gray-600 font-bold"}`}>
                    {date.getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(GanttHeader);
