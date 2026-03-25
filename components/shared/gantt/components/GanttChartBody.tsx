import React, { memo, useMemo } from "react";

import GanttGrid from "./GanttGrid";
import GanttTaskRow from "./GanttTaskRow";
import GanttLabelRow from "./GanttLabelRow";
import { GanttVisibleRow, GanttTooltipTarget, MS_PER_DAY } from "../types";
import { normalizeDate, COLUMN_WIDTH } from "../hooks/useGanttTimeline";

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
}

const FALLBACK_DAYS = 10;

const resolveBarGeometry = (
  startDate: string | Date | number | null | undefined,
  endDate:   string | Date | number | null | undefined,
  getPosition: (d: string | Date | number) => number,
  todayLeft:   number
): { left: number; width: number } => {
  const start = normalizeDate(startDate);
  const end   = normalizeDate(endDate);
  const left  = start ? getPosition(start) : todayLeft;
  if (start && end) {
    const days = Math.abs(end.getTime() - start.getTime()) / MS_PER_DAY;
    return { left, width: (Math.round(days) + 1) * COLUMN_WIDTH };
  }
  return { left, width: FALLBACK_DAYS * COLUMN_WIDTH };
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
          const { left, width } = resolveBarGeometry(row.startDate, row.endDate, getPosition, todayLeft);
          return (
            <div key={`project-${row.id}`} className="h-[44px] relative flex items-center">
              <div
                className="absolute h-[36px] rounded-lg border flex items-center px-3 gap-2 shadow-sm transition-all"
                style={{
                  left:            `${left}px`,
                  width:           `${width}px`,
                  backgroundColor: `${color}65`,
                  borderColor:     `${color}85`,
                  willChange:      "transform",
                }}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-sm font-semibold truncate text-gray-700">
                  {row.name}
                </span>
              </div>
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
            />
          );
        }

        // ── Loading Placeholder Row ──────────────────────────────────────────
        if (row.type === "loading") {
          return (
            <div
              key={row.id}
              className="h-[44px] flex items-center border-b border-gray-100"
              style={{ width: `${timelineDates.length * COLUMN_WIDTH}px` }}
            >
              {/* translateX pins the spinner to the left edge of the visible chart area */}
              <div
                className="flex items-center gap-2 px-4 py-1.5 shrink-0"
                style={{ transform: `translateX(${scrollLeft}px)` }}
              >
                <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0" />
                <span className="text-[12px] font-medium text-blue-500/80 italic whitespace-nowrap">
                  Syncing timeline data...
                </span>
              </div>
            </div>
          );
        }

        // ── Label Event Row ──────────────────────────────────────────────────
        if (row.type === "labelEvent") {
          return (
            <GanttLabelRow
              key={`label-${row.label.labelId}___${row.event.eventId}`}
              labelId={row.label.labelId}
              name={row.label.name}
              color={row.label.color}
              icon={row.label.icon}
              eventId={row.event.eventId}
              activeFrom={row.event.activeFrom}
              activeTo={row.event.activeTo}
              getPosition={getPosition}
              handleMouseDown={handleMouseDown}
              onHoverStart={onHoverStart}
              onHoverEnd={onHoverEnd}
              onClick={onMobileClick}
            />
          );
        }

        return null;
      })}
    </div>
  );
};

export default memo(GanttChartBody);
