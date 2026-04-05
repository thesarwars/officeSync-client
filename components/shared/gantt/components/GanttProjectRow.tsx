
"use client";

import React, { useMemo, useEffect, useRef, memo, useCallback } from "react";
import { GanttVisibleRow, GanttTooltipTarget, MS_PER_DAY } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";
import GanttLabelGroup from "./GanttLabelGroup";

interface GanttProjectRowProps {
  row: GanttVisibleRow & { type: "project" };
  startTimestamp: number;
  getPosition: (date: number) => number;
  onHoverStart: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd: () => void;
  onMobileClick: (target: GanttTooltipTarget) => void;
}

const arePropsEqual = (prev: GanttProjectRowProps, next: GanttProjectRowProps) => {
  return (
      prev.row === next.row &&
      prev.startTimestamp === next.startTimestamp &&
      prev.getPosition === next.getPosition &&
      prev.onHoverStart   === next.onHoverStart   &&
      prev.onHoverEnd     === next.onHoverEnd     &&
      prev.onMobileClick   === next.onMobileClick
  );
};

const GanttProjectRow = memo(({
  row,
  startTimestamp,
  getPosition,
  onHoverStart,
  onHoverEnd,
  onMobileClick,
}: GanttProjectRowProps) => {
  // console.log("GanttProjectRow render", row.name);
  const color       = row.statusColor || row.color || "#3b82f6";
  const isExpanded  = row.isExpanded;
  const bgAlpha     = isExpanded ? "cc" : "20";
  const borderAlpha = isExpanded ? "ee" : "30";

  // Refs for the loading spinner and dot icon — toggled via DOM event
  const spinnerRef = useRef<HTMLDivElement>(null);
  const dotRef     = useRef<HTMLDivElement>(null);

  const { left, width, isAutoEnd } = useMemo(() => {
    const start = row.startDate;
    const end   = row.endDate;

    const l = start !== null && start !== undefined
      ? getPosition(start)
      : 0;

    const autoEnd = !end;
    const effectiveEnd = end || ((start ?? startTimestamp) + 5 * MS_PER_DAY);
    let w: number;
    if (start || end) {
      const s = start || (effectiveEnd - 5 * MS_PER_DAY);
      const days = (effectiveEnd - s) / MS_PER_DAY;
      w = (Math.round(days) + 1) * COLUMN_WIDTH;
    } else {
      w = 10 * COLUMN_WIDTH;
    }
    return { left: l, width: w, isAutoEnd: autoEnd };
  }, [row.startDate, row.endDate, getPosition, startTimestamp]);

  useEffect(() => {
    const onRowStatus = (e: Event) => {
      const { detail } = e as CustomEvent<GanttRowStatusDetail>;
      if (detail.id !== row.id) return;

      if (detail.isUpdating) {
        if (spinnerRef.current) spinnerRef.current.style.display = "block";
        if (dotRef.current)     dotRef.current.style.display     = "none";
      } else {
        if (spinnerRef.current) spinnerRef.current.style.display = "none";
        if (dotRef.current)     dotRef.current.style.display     = "block";
      }
    };
    window.addEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
    return () => window.removeEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
  }, [row.id]);

  // STABLE INTERACTION HANDLERS
  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    onHoverStart({
      kind: "task",
      task: {
        taskId: row.id,
        name: row.name,
        startTime: row.startDate ?? 0,
        endTime: row.endDate ?? 0,
        color,
      }
    }, rect);
  }, [row.id, row.name, row.startDate, row.endDate, color, onHoverStart]);

  const handleRowClick = useCallback(() => {
    onMobileClick({
      kind: "task",
      task: {
        taskId: row.id,
        name: row.name,
        startTime: row.startDate ?? 0,
        endTime: row.endDate ?? 0,
        color,
      }
    });
  }, [row.id, row.name, row.startDate, row.endDate, color, onMobileClick]);

  return (
    <div
      className={[
        "h-[44px] relative flex items-center transition-colors duration-300",
        isExpanded ? "bg-blue-50/60 border-y border-blue-100/30" : "",
      ].join(" ")}
    >
      <div
        className={[
          "absolute h-[36px] flex items-center px-3 gap-2 transition-all duration-300",
          isAutoEnd ? "rounded-l-lg border-r-0" : "rounded-lg",
          isExpanded ? "shadow-lg border-2 z-10 scale-[1.005]" : "shadow-sm border z-0",
        ].join(" ")}
        style={{
          left:            `${left}px`,
          width:           `${width}px`,
          backgroundColor: isAutoEnd ? "" : `${color}${bgAlpha}`,
          backgroundImage: isAutoEnd ? `linear-gradient(to right, ${color}${bgAlpha} 60%, transparent 100%)` : "",
          borderColor:     `${color}${borderAlpha}`,
          willChange:      "transform, background-color, border-color",
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={onHoverEnd}
        onClick={handleRowClick}
      >
        <div
          ref={spinnerRef}
          style={{ display: "none" }}
          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"
        />
        <div
          ref={dotRef}
          className="w-2 h-2 rounded-full shrink-0 border border-gray-200"
          style={{ backgroundColor: color }}
        />
        <span className={[
          "text-md font-semibold truncate transition-colors duration-300",
          isExpanded ? "text-white" : "text-gray-700",
        ].join(" ")}>
          {row.name}
        </span>
        {isAutoEnd && (
          <span className={[
            "text-[12px] italic shrink-0 font-medium transition-colors duration-300",
            isExpanded ? "text-white/80" : "text-gray-500/80",
          ].join(" ")}>
            (No End Date)
          </span>
        )}
      </div>

      {row.labels && row.labels.length > 0 && (
        <GanttLabelGroup
          items={row.labels}
          getPosition={getPosition}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          rootParentId={row.rootParentId}
          rowId={row.id}
          rowType={row.type}
        />
      )}
    </div>
  );
}, arePropsEqual);

GanttProjectRow.displayName = "GanttProjectRow";

export default GanttProjectRow;
