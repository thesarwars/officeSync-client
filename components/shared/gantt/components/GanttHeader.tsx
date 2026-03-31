import React, { useMemo, memo, useState, useEffect, useContext, useRef } from "react";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { GanttScrollContext, GanttScrollState } from "../context/GanttScrollContext";

interface GanttHeaderProps {
  timelineDates: Date[];
  headerScrollRef: React.RefObject<HTMLDivElement | null>;
}

const OVERSCAN_COLUMNS = 40;
const THROTTLED_PX     = 880; // Only re-render if scroll moves > 20 columns (880px)

const GanttHeader = ({
  timelineDates,
  headerScrollRef,
}: GanttHeaderProps) => {
  // console.log("GanttHeader Rendering")
  
  const scrollCtx = useContext(GanttScrollContext);

  // ─── OPTIMIZATION: Track the "Render Anchor" ───
  // We only re-calculate visible slices when the scroll moves beyond our THROTTLED_PX buffer.
  const lastAnchorLeftRef = useRef(scrollCtx?.getState().scrollLeft ?? 0);
  
  const [visibleIndices, setVisibleIndices] = useState(() => {
    const state = scrollCtx?.getState() ?? { scrollLeft: 0, viewportWidth: 1000 };
    const s = Math.max(0, Math.floor(state.scrollLeft / COLUMN_WIDTH) - OVERSCAN_COLUMNS);
    const e = Math.min(timelineDates.length, Math.ceil((state.scrollLeft + state.viewportWidth) / COLUMN_WIDTH) + OVERSCAN_COLUMNS);
    return { start: s, end: e };
  });

  const lastStartRef = useRef(visibleIndices.start);
  const lastEndRef   = useRef(visibleIndices.end);

  useEffect(() => {
    if (!scrollCtx) return;

    const handleScrollSync = (state: GanttScrollState, force = false) => {
      const scrollDiff = Math.abs(state.scrollLeft - lastAnchorLeftRef.current);
      
      // OPTIMIZATION: If we haven't crossed the 20-column buffer, skip React re-render.
      // We bypass this if 'force' is true (e.g. on timeline expansion/sync).
      if (!force && scrollDiff < THROTTLED_PX) return;

      const newStart = Math.max(0, Math.floor(state.scrollLeft / COLUMN_WIDTH) - OVERSCAN_COLUMNS);
      const newEnd   = Math.min(timelineDates.length, Math.ceil((state.scrollLeft + state.viewportWidth) / COLUMN_WIDTH) + OVERSCAN_COLUMNS);

      if (force || newStart !== lastStartRef.current || newEnd !== lastEndRef.current) {
        lastStartRef.current = newStart;
        lastEndRef.current   = newEnd;
        lastAnchorLeftRef.current = state.scrollLeft;
        setVisibleIndices({ start: newStart, end: newEnd });
      }
    };

    // ─── CRITICAL: Forced Sync on Timeline Change ───
    // This ensures that when new data is loaded and the timeline shifts/expands,
    // the header immediately recalculates its indices instead of waiting for a scroll event.
    handleScrollSync(scrollCtx.getState(), true);

    return scrollCtx.subscribe(handleScrollSync);
  }, [scrollCtx, timelineDates]); // Note: Dependency on timelineDates array reference

  const { start: startIndex, end: endIndex } = visibleIndices;

  // We slice based on indices to only render visible days
  const visibleDates = useMemo(() => {
    return timelineDates.slice(startIndex, endIndex).map((date, i) => ({
      date,
      absoluteIndex: startIndex + i
    }));
  }, [timelineDates, startIndex, endIndex]);

  // Group months based on the visible days
  const visibleMonths = useMemo(() => {
    const result: { label: string; daysCount: number; offset: number }[] = [];
    const firstWeekStart = Math.floor(startIndex / 7) * 7;

    for (let i = firstWeekStart; i < endIndex; i += 7) {
      if (i < 0) continue;
      const date = timelineDates[i];
      if (!date) continue;
      const label = date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
      result.push({ label, daysCount: 7, offset: i * COLUMN_WIDTH });
    }
    return result;
  }, [timelineDates, startIndex, endIndex]);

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
          width:    `${timelineDates.length * COLUMN_WIDTH}px`,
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
  // 1. Check if the timeline reference is the same (Fastest)
  if (prev.timelineDates === next.timelineDates && prev.headerScrollRef === next.headerScrollRef) {
    return true;
  }

  // 2. If reference changed, check if the content bounds are the same (Fallback)
  const pDates = prev.timelineDates;
  const nDates = next.timelineDates;

  if (pDates.length !== nDates.length) return false;
  if (pDates.length === 0) return true;

  const pStartTs = pDates[0].getTime();
  const pEndTs   = pDates[pDates.length - 1].getTime();
  const nStartTs = nDates[0].getTime();
  const nEndTs   = nDates[nDates.length - 1].getTime();

  const isMatch = pStartTs === nStartTs && pEndTs === nEndTs;
  return isMatch && prev.headerScrollRef === next.headerScrollRef;
});
