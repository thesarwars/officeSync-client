import React, { useMemo, memo, useState, useEffect, useContext, useRef } from "react";
import { MS_PER_DAY } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { GanttScrollContext, GanttScrollState } from "../context/GanttScrollContext";

interface GanttHeaderProps {
  totalDays:       number;
  anchorTimestamp: number;
  headerScrollRef: React.RefObject<HTMLDivElement | null>;
}

const OVERSCAN_COLUMNS = 40;
const THROTTLED_PX     = 880; // Only re-render if scroll moves > 20 columns (880px)

const GanttHeader = ({
  totalDays,
  anchorTimestamp,
  headerScrollRef,
}: GanttHeaderProps) => {
  // console.log("GanttHeader Rendering")
  
  const scrollCtx = useContext(GanttScrollContext);

  const lastAnchorLeftRef = useRef(scrollCtx?.getState().scrollLeft ?? 0);
  
  const [visibleIndices, setVisibleIndices] = useState(() => {
    const state = scrollCtx?.getState() ?? { scrollLeft: 0, viewportWidth: 1000 };
    const s = Math.max(0, Math.floor(state.scrollLeft / COLUMN_WIDTH) - OVERSCAN_COLUMNS);
    const e = Math.min(totalDays, Math.ceil((state.scrollLeft + state.viewportWidth) / COLUMN_WIDTH) + OVERSCAN_COLUMNS);
    return { start: s, end: e };
  });

  const lastStartRef = useRef(visibleIndices.start);
  const lastEndRef   = useRef(visibleIndices.end);

  useEffect(() => {
    if (!scrollCtx) return;

    const handleScrollSync = (state: GanttScrollState, force = false) => {
      const scrollDiff = Math.abs(state.scrollLeft - lastAnchorLeftRef.current);
      
      if (!force && scrollDiff < THROTTLED_PX) return;

      const newStart = Math.max(0, Math.floor(state.scrollLeft / COLUMN_WIDTH) - OVERSCAN_COLUMNS);
      const newEnd   = Math.min(totalDays, Math.ceil((state.scrollLeft + state.viewportWidth) / COLUMN_WIDTH) + OVERSCAN_COLUMNS);

      if (force || newStart !== lastStartRef.current || newEnd !== lastEndRef.current) {
        lastStartRef.current = newStart;
        lastEndRef.current   = newEnd;
        lastAnchorLeftRef.current = state.scrollLeft;
        setVisibleIndices({ start: newStart, end: newEnd });
      }
    };

    handleScrollSync(scrollCtx.getState(), true);
    return scrollCtx.subscribe(handleScrollSync);
  }, [scrollCtx, totalDays]);

  const { start: startIndex, end: endIndex } = visibleIndices;

  // ─── VIRTUALIZED GENERATION ───────────────────────────────────────────────
  // We generate only the dates required for the current viewport slice.
  const { visibleDates, visibleMonths } = useMemo(() => {
    const dates: { date: Date; absoluteIndex: number }[] = [];
    for (let i = startIndex; i < endIndex; i++) {
       dates.push({
         date: new Date(anchorTimestamp + i * MS_PER_DAY),
         absoluteIndex: i
       });
    }

    const months: { label: string; daysCount: number; offset: number }[] = [];
    const firstWeekStart = Math.floor(startIndex / 7) * 7;

    for (let i = firstWeekStart; i < endIndex; i += 7) {
      if (i < 0) continue;
      const date = new Date(anchorTimestamp + i * MS_PER_DAY);
      const label = date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
      months.push({ label, daysCount: 7, offset: i * COLUMN_WIDTH });
    }

    return { visibleDates: dates, visibleMonths: months };
  }, [startIndex, endIndex, anchorTimestamp]);

  const todayTs = useMemo(() => {
    const d = new Date();
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }, []);

  return (
    <div
      ref={headerScrollRef}
      className="flex flex-col border-b border-gray-100 bg-white sticky top-0 z-40 select-none overflow-hidden"
    >
      <div
        style={{
          width:    `${totalDays * COLUMN_WIDTH}px`,
          height:   "68px",
          position: "relative",
        }}
      >
        {/* Months Row */}
        <div className="flex bg-gray-50/50 h-[32px] relative border-b border-gray-100/50">
          {visibleMonths.map((month, idx) => (
            <div
              key={`${month.label}-${idx}`}
              className="absolute h-full flex items-center px-4 border-r border-gray-100/50"
              style={{
                left:  `${month.offset}px`,
                width: `${month.daysCount * COLUMN_WIDTH}px`,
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
          {visibleDates.map(({ date, absoluteIndex }) => {
            const dow = date.getUTCDay();
            const isWeekend = dow === 0 || dow === 6;
            const dateTs = date.getTime();
            const isToday = dateTs === todayTs;

            return (
              <div
                key={`${absoluteIndex}-${dateTs}`}
                className={[
                  "absolute flex flex-col items-center justify-center border-r border-gray-50/80",
                  isWeekend ? "bg-gray-50/40" : "",
                  isToday   ? "bg-blue-50/50" : "",
                ].join(" ")}
                style={{ 
                  left:  `${absoluteIndex * COLUMN_WIDTH}px`, 
                  width: `${COLUMN_WIDTH}px`,
                  height: "36px"
                }}
              >
                <span className={`text-[10px] text-center w-full uppercase ${isToday ? "text-blue-600 font-black" : "text-gray-400 font-bold"}`}>
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][dow]}
                </span>
                <span className={`text-[12px] text-center w-full ${isToday ? "text-blue-600 font-black" : "text-gray-600 font-bold"}`}>
                  {date.getUTCDate()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default memo(GanttHeader, (prev, next) => {
  return (
    prev.totalDays === next.totalDays &&
    prev.anchorTimestamp === next.anchorTimestamp &&
    prev.headerScrollRef === next.headerScrollRef
  );
});
