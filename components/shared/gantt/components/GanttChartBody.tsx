import React, { memo, useMemo } from "react";

import GanttGrid from "./GanttGrid";
import GanttTaskRow from "./GanttTaskRow";
import GanttProjectRow from "./GanttProjectRow";
import { GanttVisibleRow, GanttTooltipTarget } from "../types";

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
  startTimestamp:  number;
}

const COLUMN_WIDTH = 44;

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
  startTimestamp,
}: GanttChartBodyProps) => {
  // console.log("GanttChartBody Rendering")
  const slicedRows = useMemo(() => visibleRows.slice(visibleRange.start, visibleRange.end), [visibleRows, visibleRange]);
  const paddingTop = visibleRange.start * rowHeight;
  const todayLeft  = useMemo(() => {
    const d = new Date();
    const utcToday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    return getPosition(utcToday);
  }, [getPosition]);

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
      {/* GanttGrid subscribes to scroll context internally — no scroll props */}
      <GanttGrid timelineDates={timelineDates} />

      {slicedRows.map((row) => {
        // ── FIX 5c: GanttProjectRow is now a proper memoized component ─────
        // It bails out of re-renders when its own data hasn't changed.
        // No scrollLeft/viewportWidth — labels subscribe to context directly.
        if (row.type === "project") {
          return (
            <GanttProjectRow
              key={`project-${row.id}`}
              row={row as GanttVisibleRow & { type: "project" }}
              startTimestamp={startTimestamp}
              onHoverStart={onHoverStart}
              onHoverEnd={onHoverEnd}
              onMobileClick={onMobileClick}
            />
          );
        }

        // ── Task Row ─────────────────────────────────────────────────────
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
              startTimestamp={startTimestamp}
              rootParentId={row.rootParentId}
            />
          );
        }

        // ── Subtask Row ──────────────────────────────────────────────────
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
              startTimestamp={startTimestamp}
              rootParentId={row.rootParentId}
            />
          );
        }

        // ── Loading Skeleton Row ────────────────────────────────────────
        // Shown while a subtask node's API data is in-flight.
        // Replaces the blank gap that would otherwise appear.
        if (row.type === "loading") {
          return (
            <div
              key={row.id}
              className="h-[44px] relative flex items-center"
            >
              <div className="absolute left-4 flex items-center gap-2 px-3 h-[28px] rounded-lg overflow-hidden"
                style={{ width: "180px", backgroundColor: "#e5e7eb" }}
              >
                {/* Shimmer sweep */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)",
                    animation: "shimmer 1.4s infinite",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div className="w-3 h-3 rounded-full border-2 border-gray-300 border-t-transparent animate-spin shrink-0" />
                <span className="text-xs text-gray-400 font-medium">Loading...</span>
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};

export default memo(GanttChartBody);
