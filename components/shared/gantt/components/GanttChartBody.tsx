import React, { memo } from "react";
import GanttGrid from "./GanttGrid";
import GanttTaskRow from "./GanttTaskRow";
import GanttLabelRow from "./GanttLabelRow";
import { GanttVisibleRow, GanttTask, GanttTooltipTarget } from "../types";
import { normalizeDate, COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttChartBodyProps {
  visibleRows:     GanttVisibleRow[];
  timelineDates:   Date[];
  getPosition:     (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel?: boolean) => void;
  onHoverStart:    (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd:      () => void;
  onMobileClick:   (target: GanttTooltipTarget) => void;
  rowHeight:       number;
  visibleRange:    { start: number; end: number };
  minHeight?:      number;
}

const FALLBACK_DAYS = 10;

const resolveBarGeometry = (
  startDate: string | Date | null | undefined,
  endDate:   string | Date | null | undefined,
  getPosition: (d: string | Date) => number,
  todayLeft:   number
): { left: number; width: number } => {
  const start = normalizeDate(startDate);
  const end   = normalizeDate(endDate);
  const left  = start ? getPosition(start) : todayLeft;
  if (start && end) {
    const days = Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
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
}: GanttChartBodyProps) => {
  // console.log("GanttChartBody Rendering")
  const slicedRows = visibleRows.slice(visibleRange.start, visibleRange.end);
  const paddingTop = visibleRange.start * rowHeight;
  const todayLeft  = getPosition(new Date());

  return (
    <div
      className="relative"
      style={{
        width:     `${timelineDates.length * 44}px`,
        height:    `${visibleRows.length * rowHeight}px`,
        minHeight: minHeight ? `${minHeight}px` : "100%",
        paddingTop: `${paddingTop}px`,
      }}
    >
      <GanttGrid timelineDates={timelineDates} />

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
                  backgroundColor: `${color}25`,
                  borderColor:     `${color}45`,
                }}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-sm font-semibold truncate" style={{ color }}>
                  {row.name}
                </span>
              </div>
            </div>
          );
        }

        // ── Task Row (parent) ────────────────────────────────────────────────
        if (row.type === "task") {
          const taskForRow: GanttTask = {
            taskId:    row.id,
            name:      row.name,
            startTime: (row.startDate as string | Date) ?? "",
            endTime:   (row.endDate   as string | Date) ?? "",
            color:     row.color || row.statusColor || "#3b82f6",
          };
          return (
            <GanttTaskRow
              key={`task-${row.id}`}
              task={taskForRow}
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
          const taskForRow: GanttTask = {
            taskId:    row.id,
            name:      row.name,
            startTime: (row.startDate as string | Date) ?? "",
            endTime:   (row.endDate   as string | Date) ?? "",
            color:     row.color || "#6366f1",
          };
          return (
            <GanttTaskRow
              key={`subtask-${row.id}`}
              task={taskForRow}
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

        // ── Label Event Row ──────────────────────────────────────────────────
        if (row.type === "labelEvent") {
          return (
            <GanttLabelRow
              key={`label-${row.label.labelId}___${row.event.eventId}`}
              label={row.label}
              event={row.event}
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
