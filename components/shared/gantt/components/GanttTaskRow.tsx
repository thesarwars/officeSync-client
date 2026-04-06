
"use client";

import React, { memo, useMemo, useRef, useEffect, useCallback } from "react";
import { MS_PER_DAY, GanttTooltipTarget, GanttLabelItem } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import GanttLabelGroup from "./GanttLabelGroup";
import { GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";

interface GanttTaskRowProps {
  taskId: string;
  name: string;
  startTime: number | null;
  endTime: number | null;
  color: string;
  variant?: "parent" | "child";
  getPosition: (date: number) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel?: boolean) => void;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
  todayLeft: number;
  isLoading?: boolean;
  isExpanded?: boolean;
  labels?: GanttLabelItem[];
  startTimestamp: number;
  rootParentId: string;
  parentId?: string;
  rowType?: 'task' | 'subtask';
}

const GanttTaskRow = memo(({
  taskId,
  name,
  startTime,
  endTime,
  color,
  variant = "child",
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
  todayLeft,
  isLoading: initialLoading = false,
  isExpanded = false,
  labels = [],
  startTimestamp,
  rootParentId,
  parentId,
  rowType = 'task'
}: GanttTaskRowProps) => {
  // console.log("GanttTaskRow render", name);
  const barRef        = useRef<HTMLDivElement>(null);
  const rowRef        = useRef<HTMLDivElement>(null);
  const spinnerRef    = useRef<HTMLDivElement>(null);
  const dotRef        = useRef<HTMLDivElement>(null);
  const noEndLabelRef = useRef<HTMLSpanElement>(null);
  const isUpdatingRef = useRef(false);

  /**
   * REFINED 3-LEVEL VISUAL HIERARCHY:
   * 1. Expanded Parent   -> Solid color (ff), White text.
   * 2. Subtask (Child)   -> Medium-dimmed (40), Dark text, Solid border.
   * 3. Unexpanded Parent -> Light-dimmed (20), Dark text, No border.
   */
  const barStyles = useMemo(() => {
    // ANY expanded row (parent or expanded subtask) shows solid — it has children beneath it
    if (isExpanded) {
      return { 
        bgOpacity: "ff", 
        textColor: "text-white", 
        textShadow: "drop-shadow-sm", 
        border: "none", 
        shadow: "shadow-md",
        fontSize: "text-[12px]",
        fontWeight: "font-semibold"
      };
    }
    // Non-expanded child subtask — medium-dimmed with a stronger accent border
    if (variant === "child") {
      return { 
        bgOpacity: "40", 
        textColor: "text-gray-800", 
        textShadow: "", 
        border: `2px solid ${color}cc`, 
        shadow: "shadow-sm" 
      };
    }
    // Non-expanded top-level parent — ghost state
    return { bgOpacity: "20", textColor: "text-gray-700", textShadow: "", border: "none", shadow: "shadow-sm" };
  }, [variant, isExpanded, color]);

  const baseStart = useMemo(() => startTime ?? startTimestamp, [startTime, startTimestamp]);
  const baseEnd   = useMemo(() => endTime ?? (baseStart + 5 * MS_PER_DAY), [endTime, baseStart]);

  const initialLeft  = useMemo(() => getPosition(baseStart), [baseStart, getPosition]);
  const isAutoEnd    = !endTime;
  const initialWidth = useMemo(() => {
    if (!endTime) return 6 * COLUMN_WIDTH;
    const days = (baseEnd - baseStart) / MS_PER_DAY;
    return (Math.round(days) + 1) * COLUMN_WIDTH;
  }, [baseStart, baseEnd, endTime]);

  // ── DOM event handler (zero React re-renders during interactions) ────────────
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<GanttRowStatusDetail>).detail;
      if (detail.id !== taskId) return;
      if (!barRef.current) return;

      // ── 1. Live drag/resize: update position AND visual state via DOM ─────────
      const optS = detail.optimisticUpdate?.startTime;
      const optE = detail.optimisticUpdate?.endTime;
      if (optS !== undefined && optE !== undefined && optS !== null && optE !== null) {
        if (typeof optS === "number" && typeof optE === "number") {
          const left  = getPosition(optS);
          const days  = (optE - optS) / MS_PER_DAY;
          const width = (Math.round(days) + 1) * COLUMN_WIDTH;
          barRef.current.style.left  = `${left}px`;
          barRef.current.style.width = `${width}px`;

          // Only transition gradient → solid when RESIZING THE END POINT.
          // Move and resize-start don't change the end date — keep the gradient.
          //
          // Solid style is applied per-variant (from barStyles captured in closure):
          //   • Expanded Parent   → full opacity (ff),  no border
          //   • Subtask (child)   → medium-dimmed (40), solid accent border
          //   • Unexpanded Parent → ghost (20),          no border
          if (!endTime && detail.interactionType === "resize-end") {
            barRef.current.style.maskImage = "none";
            barRef.current.style.webkitMaskImage = "none";
            // Apply full border wrap when an end date is added
            barRef.current.style.borderTop = barStyles.border;
            barRef.current.style.borderBottom = barStyles.border;
            barRef.current.style.borderLeft = barStyles.border;
            barRef.current.style.borderRight = barStyles.border;
            if (noEndLabelRef.current) noEndLabelRef.current.style.display = "none";
          }
        }
        return; // Position update only — do NOT dim or toggle isUpdating
      }


      // ── 2. Reset after server commit (optimisticUpdate === null) ─────────────
      if (detail.optimisticUpdate === null) {
        isUpdatingRef.current = false;
        barRef.current.style.opacity = "1";
        if (rowRef.current)     rowRef.current.style.backgroundColor = "transparent";
        if (spinnerRef.current) spinnerRef.current.style.display = "none";
        if (dotRef.current)     dotRef.current.style.display = "";

        if (!endTime && !detail.didSucceed) {
          // API FAILED for an auto-end task — restore gradient & "(No End Date)"
          barRef.current.style.maskImage = "linear-gradient(to right, black 80%, transparent 100%)";
          barRef.current.style.webkitMaskImage = "linear-gradient(to right, black 80%, transparent 100%)";
          // Restore the "open" border style
          barRef.current.style.borderTop = barStyles.border;
          barRef.current.style.borderBottom = barStyles.border;
          barRef.current.style.borderLeft = barStyles.border;
          barRef.current.style.borderRight = "none";
          barRef.current.style.width           = `${6 * COLUMN_WIDTH}px`;
          if (noEndLabelRef.current) noEndLabelRef.current.style.display = "";
        } else if (detail.didSucceed) {
          // ─── API SUCCEEDED ───
          // Do NOT reset styles from props (startTime/endTime).
          // Allow the last optimistic position to persist until the Parent 
          // React cycle naturally re-renders this component with new props.
          // This prevents the "rollback" flicker.
        } else if (startTime !== null && endTime !== null) {
          // API FAILED (and not auto-end) — restore from original props
          barRef.current.style.left  = `${getPosition(startTime)}px`;
          const days = (endTime - startTime) / MS_PER_DAY;
          barRef.current.style.width = `${(Math.round(days) + 1) * COLUMN_WIDTH}px`;
        }
        return;
      }

      // ── 3. isUpdating only — dim bar during API commit phase ─────────────────
      if (detail.isUpdating !== undefined) {
        isUpdatingRef.current = detail.isUpdating;
        barRef.current.style.opacity = detail.isUpdating ? "0.7" : "1";
        if (rowRef.current) {
          rowRef.current.style.backgroundColor = detail.isUpdating ? "rgba(249, 250, 251, 0.5)" : "transparent";
        }
        if (spinnerRef.current) spinnerRef.current.style.display = detail.isUpdating ? "block" : "none";
        if (dotRef.current)     dotRef.current.style.display     = detail.isUpdating ? "none"  : "";
      }
    };

    window.addEventListener(GANTT_ROW_STATUS_EVENT, handler);
    return () => window.removeEventListener(GANTT_ROW_STATUS_EVENT, handler);
  }, [taskId, getPosition, startTime, endTime, startTimestamp, color, barStyles.bgOpacity, barStyles.border]);

  // STABLE INTERACTION HANDLERS
  const handleBarInteraction = useCallback((e: React.MouseEvent, type: "move" | "resize-start" | "resize-end") => {
    if (isUpdatingRef.current) return;
    handleMouseDown(e, taskId, type);
  }, [handleMouseDown, taskId]);

  const handleRowClick = useCallback(() => {
    if (onClick && !isUpdatingRef.current) {
      onClick({ kind: "task", task: { taskId, name, startTime: startTime ?? 0, endTime: endTime ?? 0, color } });
    }
  }, [onClick, taskId, name, startTime, endTime, color]);

  const handleLabelMouseDown = useMemo(() => (e: React.MouseEvent, type: "move" | "resize-start" | "resize-end") => {
    handleMouseDown(e, taskId, type, true);
  }, [handleMouseDown, taskId]);

  const handleMouseEnter = useCallback(() => {
    if (onHoverStart && !isUpdatingRef.current) {
      onHoverStart(
        { kind: "task", task: { taskId, name, startTime: startTime ?? 0, endTime: endTime ?? 0, color } },
        barRef.current!.getBoundingClientRect()
      );
    }
  }, [taskId, name, startTime, endTime, color, onHoverStart]);

  return (
    <div
      ref={rowRef}
      className={`group relative h-[44px] border-b border-gray-100/50 hover:bg-gray-50/50 transition-colors ${
        variant === "parent" ? (isExpanded ? "bg-blue-50/20" : "bg-gray-50/10") : ""
      }`}
      onClick={handleRowClick}
    >
      {/* Today column highlight */}
      <div
        className="absolute top-0 bottom-0 w-[44px] bg-blue-50/30 pointer-events-none"
        style={{ left: todayLeft }}
      />

      {/* ── Task Bar ──────────────────────────────────────────────────────────── */}
      <div
        ref={barRef}
        className={`absolute top-[6px] h-[32px] rounded-md ${barStyles.shadow} cursor-grab active:cursor-grabbing transition-[opacity,background-color] duration-200 overflow-hidden flex items-center px-2 gap-1.5`}
        style={{
          left:            initialLeft,
          width:           initialWidth,
          backgroundColor: `${color}${barStyles.bgOpacity}`,
          // Explicitly define sides to avoid "conflicting shorthand/longhand" warnings
          borderTop:       barStyles.border,
          borderBottom:    barStyles.border,
          borderLeft:      barStyles.border,
          borderRight:     isAutoEnd ? "none" : barStyles.border,
          maskImage:       isAutoEnd ? "linear-gradient(to right, black 80%, transparent 100%)" : "none",
          WebkitMaskImage: isAutoEnd ? "linear-gradient(to right, black 80%, transparent 100%)" : "none",
          opacity:         initialLoading ? 0.6 : 1,
        }}
        onMouseDown={(e) => handleBarInteraction(e, "move")}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => onHoverEnd?.()}
      >
        {/* Left resize handle — always rendered */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-black/10 rounded-l-md"
          onMouseDown={(e) => { e.stopPropagation(); handleBarInteraction(e, "resize-start"); }}
        />

        {/* Right resize handle — always rendered (allows setting an end date for auto-end tasks) */}
        <div
          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-black/10 rounded-r-md"
          onMouseDown={(e) => { e.stopPropagation(); handleBarInteraction(e, "resize-end"); }}
        />

        {/* Status dot / spinner — toggled via DOM ref during loading */}
        <div
          ref={spinnerRef}
          style={{ display: "none" }}
          className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"
        />
        <div
          ref={dotRef}
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: barStyles.bgOpacity === "ff" ? "white" : color }}
        />

        {/* Task name */}
        <span className={`truncate transition-colors ${barStyles.fontSize || "text-[11px]"} ${barStyles.fontWeight || "font-medium"} ${barStyles.textColor} ${barStyles.textShadow}`}>
          {name}
        </span>

        {/* "(No End Date)" label — hidden via ref when user sets an end date by dragging */}
        {isAutoEnd && (
          <span
            ref={noEndLabelRef}
            className={`text-[9px] italic shrink-0 transition-colors ${
              isExpanded && variant === "parent" ? "text-white/70" : "text-gray-500/80"
            }`}
          >
            (No End Date)
          </span>
        )}
      </div>

      {/* ── Labels rendered OUTSIDE bar so overflow-hidden doesn't clip them ─── */}
      {labels.length > 0 && (
        <GanttLabelGroup
          items={labels}
          getPosition={getPosition}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          onMouseDown={handleLabelMouseDown}
          rootParentId={rootParentId}
          parentId={parentId}
          rowId={taskId}
          rowType={rowType}
        />
      )}
    </div>
  );
}, (prev, next) => {
  return (
    prev.taskId          === next.taskId          &&
    prev.name            === next.name            &&
    prev.color           === next.color           &&
    prev.isLoading       === next.isLoading       &&
    prev.todayLeft       === next.todayLeft       &&
    prev.getPosition     === next.getPosition     &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.onHoverStart    === next.onHoverStart    &&
    prev.onHoverEnd      === next.onHoverEnd      &&
    prev.onClick         === next.onClick         &&
    prev.labels          === next.labels          &&
    prev.rootParentId    === next.rootParentId    &&
    prev.startTimestamp === next.startTimestamp &&
    prev.startTime       === next.startTime       &&
    prev.endTime         === next.endTime         &&
    prev.isExpanded      === next.isExpanded      &&
    prev.variant         === next.variant         &&
    prev.rowType        === next.rowType
  );
});

GanttTaskRow.displayName = "GanttTaskRow";

export default GanttTaskRow;
