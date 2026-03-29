import React, { memo, useMemo } from "react";

import GanttGrid from "./GanttGrid";
import GanttTaskRow from "./GanttTaskRow";
import { GanttVisibleRow, GanttTooltipTarget, MS_PER_DAY } from "../types";
import { normalizeDate, COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import GanttLabelGroup from "./GanttLabelGroup";

interface GanttChartBodyProps {
  visibleRows:     GanttVisibleRow[];
  timelineDates:   Date[];
  getPosition:     (date: string | Date | number) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel?: boolean) => void;
  onHoverStart:    (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd:      () => void;
  onMobileClick:   (target: GanttTooltipTarget) => void;
  rowHeight:       number;
  visibleRange:    { start: number; end: number };
  minHeight?:      number;
  scrollLeft:      number;
  viewportWidth:   number;
  startTimestamp:  number;
}

const FALLBACK_DAYS = 10;

const resolveBarGeometry = (
  startDate: string | Date | number | null | undefined,
  endDate:   string | Date | number | null | undefined,
  getPosition: (d: string | Date | number) => number,
  todayLeft:   number
): { left: number; width: number; isAutoEnd: boolean } => {
  const start = normalizeDate(startDate);
  const end   = normalizeDate(endDate);
  const left  = start ? getPosition(start) : todayLeft;
  
  const isAutoEnd = !end;
  // If no end date, show 5 days by default but mark as AutoEnd
  const effectiveEnd = end || new Date((start?.getTime() || todayLeft) + 5 * MS_PER_DAY);
  
  if (start || end) {
    const s = start || new Date(effectiveEnd.getTime() - 5 * MS_PER_DAY);
    const e = effectiveEnd;
    const days = Math.abs(e.getTime() - s.getTime()) / MS_PER_DAY;
    return { left, width: (Math.round(days) + 1) * COLUMN_WIDTH, isAutoEnd };
  }
  
  return { left, width: FALLBACK_DAYS * COLUMN_WIDTH, isAutoEnd: true };
};

const GanttChartBody = ({
  visibleRows,
  timelineDates,
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onMobileClick,
  rowHeight,
  visibleRange,
  minHeight,
  scrollLeft,
  viewportWidth,
  startTimestamp,
}: GanttChartBodyProps) => {
  // console.log("GanttChartBody Rendering")
  const slicedRows = useMemo(() => visibleRows.slice(visibleRange.start, visibleRange.end), [visibleRows, visibleRange]);
  const paddingTop = visibleRange.start * rowHeight;
  const todayLeft  = useMemo(() => getPosition(new Date()), [getPosition]);

  return (
    <div
      className="relative overflow-hidden"
      style={{
        width:     `${timelineDates.length * COLUMN_WIDTH}px`,
        height:    `${visibleRows.length * rowHeight}px`,
        minHeight: minHeight ? `${minHeight}px` : "100%",
        paddingTop: `${paddingTop}px`,
      }}
    >
      <GanttGrid 
        timelineDates={timelineDates} 
        scrollLeft={scrollLeft}
        viewportWidth={viewportWidth}
      />

      {slicedRows.map((row) => {
        // ── Project Row ──────────────────────────────────────────────────────
        if (row.type === "project") {
          const color = row.statusColor || row.color || "#3b82f6";
          const isExpanded = row.isExpanded;
          const bgAlpha     = isExpanded ? "cc" : "20"; // 80% vs 12.5%
          const borderAlpha = isExpanded ? "ee" : "30";
          const { left, width, isAutoEnd } = resolveBarGeometry(row.startDate, row.endDate, getPosition, todayLeft);
          return (
            <div 
              key={`project-${row.id}`} 
              className={[
                "h-[44px] relative flex items-center transition-colors duration-300",
                isExpanded ? "bg-blue-50/60 border-y border-blue-100/30" : ""
              ].join(" ")}
            >
              <div
                className={[
                  "absolute h-[36px] flex items-center px-3 gap-2 transition-all duration-300",
                  isAutoEnd ? "rounded-l-lg border-r-0" : "rounded-lg",
                  isExpanded ? "shadow-lg border-2 z-10 scale-[1.005]" : "shadow-sm border z-0"
                ].join(" ")}
                style={{
                  left:            `${left}px`,
                  width:           `${width}px`,
                  backgroundColor: isAutoEnd ? "" : `${color}${bgAlpha}`,
                  backgroundImage: isAutoEnd ? `linear-gradient(to right, ${color}${bgAlpha} 60%, transparent 100%)` : "",
                  borderColor:     `${color}${borderAlpha}`,
                  willChange:      "transform, background-color, border-color",
                }}
              >
                {row.isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <div className="w-2 h-2 rounded-full shrink-0 border border-gray-200" style={{ backgroundColor: color }} />
                )}
                <span className="text-md font-semibold truncate text-gray-700">
                  {row?.name}
                </span>
              </div>

              {/* Project Labels — Moved outside the bar to avoid double-translation */}
              <GanttLabelGroup 
                labels={row.labels || []}
                startTimestamp={startTimestamp}
                scrollLeft={scrollLeft}
                viewportWidth={viewportWidth}
                onHoverStart={onHoverStart}
                onHoverEnd={onHoverEnd}
                onClick={onMobileClick}
              />
            </div>
          );
        }

        // ── Task Row (parent) ────────────────────────────────────────────────
        if (row.type === "task") {
          return (
            <GanttTaskRow
              key={`task-${row.id}`}
              taskId={row.id}
              name={row.name}
              startTime={row.startDate ?? ""}
              endTime={row.endDate ?? ""}
              color={row.color || row.statusColor || "#3b82f6"}
              variant={row.variant}
              getPosition={getPosition}
              handleMouseDown={handleMouseDown}
              onHoverStart={onHoverStart}
              onHoverEnd={onHoverEnd}
              onClick={onMobileClick}
              todayLeft={todayLeft}
              isLoading={row.isLoading}
              isExpanded={row.isExpanded}
              labels={row.labels}
              scrollLeft={scrollLeft}
              viewportWidth={viewportWidth}
              startTimestamp={startTimestamp}
            />
          );
        }

        // ── Subtask Row ──────────────────────────────────────────────────────
        if (row.type === "subtask") {
          return (
            <GanttTaskRow
              key={`subtask-${row.id}`}
              taskId={row.id}
              name={row.name}
              startTime={row.startDate ?? ""}
              endTime={row.endDate ?? ""}
              color={row.color || "#6366f1"}
              variant="child"
              getPosition={getPosition}
              handleMouseDown={handleMouseDown}
              onHoverStart={onHoverStart}
              onHoverEnd={onHoverEnd}
              onClick={onMobileClick}
              todayLeft={todayLeft}
              isLoading={row.isLoading}
              labels={row.labels}
              scrollLeft={scrollLeft}
              viewportWidth={viewportWidth}
              startTimestamp={startTimestamp}
            />
          );
        }

        return null;
      })}
    </div>
  );
};

export default memo(GanttChartBody);
