import React, { useMemo, useEffect, useRef } from "react";
import { GanttTask, GanttInteractionUpdate } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT } from "../hooks/useGanttInteractions";

/** Fallback width when endDate is missing = 10 days */
const FALLBACK_DAYS = 10;

interface GanttTaskRowProps {
  task: GanttTask;
  /** 'parent' = top-level task (Tasks page, bolder); 'child' = nested subtask bar */
  variant?: "parent" | "child";
  isDragging: boolean;
  isUpdating?: boolean;
  draggingType?: "move" | "resize-start" | "resize-end" | null;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end") => void;
  onHoverStart?: (task: GanttTask, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (task: GanttTask) => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
  /** Pixel offset of today — used as position fallback when startDate is also missing */
  todayLeft: number;
}

const GanttTaskRow = ({
  task,
  variant = "child",
  isDragging,
  isUpdating,
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
  optimisticUpdate,
  todayLeft,
}: GanttTaskRowProps) => {
  // console.log("GanttTaskRow rendering")
  const barRef  = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);

  // Resolved dates (prefer optimistic, then task, then null)
  const baseStart = optimisticUpdate ? normalizeDate(optimisticUpdate.startTime) : normalizeDate(task.startTime);
  const baseEnd   = optimisticUpdate ? normalizeDate(optimisticUpdate.endTime)   : normalizeDate(task.endTime);

  const hasBothDates = !!(baseStart && baseEnd);

  /**
   * Left position:
   *   startDate present → getPosition(startDate)
   *   startDate missing  → today
   */
  const initialLeft = useMemo(
    () => (baseStart ? getPosition(baseStart) : todayLeft),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseStart, todayLeft]
  );

  /**
   * Width:
   *   both dates present → exact duration
   *   otherwise          → 10-day fallback
   */
  const initialWidth = useMemo(() => {
    if (baseStart && baseEnd) {
      const days = Math.abs(baseEnd.getTime() - baseStart.getTime()) / (1000 * 60 * 60 * 24);
      return (Math.round(days) + 1) * COLUMN_WIDTH;
    }
    return FALLBACK_DAYS * COLUMN_WIDTH;
  }, [baseStart, baseEnd]);

  // ── Live drag updates (only when both dates exist → bar is draggable) ────────
  useEffect(() => {
    if (!hasBothDates) return;

    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== task.taskId || detail.isLabel) return;
      if (!barRef.current) return;

      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);

      rafIdRef.current = requestAnimationFrame(() => {
        const { offset, type } = detail;
        const newStart = new Date(baseStart!);
        const newEnd   = new Date(baseEnd!);

        if (type === "move") {
          newStart.setDate(newStart.getDate() + offset);
          newEnd.setDate(newEnd.getDate() + offset);
        } else if (type === "resize-start") {
          newStart.setDate(newStart.getDate() + offset);
          if (newStart >= newEnd) newStart.setDate(newEnd.getDate() - 1);
        } else if (type === "resize-end") {
          newEnd.setDate(newEnd.getDate() + offset);
          if (newEnd <= newStart) newEnd.setDate(newStart.getDate() + 1);
        }

        const newLeft  = getPosition(newStart);
        const newDays  = Math.abs(newEnd.getTime() - newStart.getTime()) / (1000 * 60 * 60 * 24);
        const newWidth = (Math.round(newDays) + 1) * COLUMN_WIDTH;

        if (barRef.current) {
          barRef.current.style.left  = `${newLeft}px`;
          barRef.current.style.width = `${newWidth}px`;
        }
        rafIdRef.current = null;
      });
    };

    window.addEventListener(GANTT_INTERACTION_EVENT, onUpdate);
    return () => {
      window.removeEventListener(GANTT_INTERACTION_EVENT, onUpdate);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [hasBothDates, task.taskId, baseStart, baseEnd, getPosition]);

  const dotStyle = useMemo(() => ({ backgroundColor: task.color }), [task.color]);

  // Shared styling
  const bgOpacity    = variant === "parent" ? "18" : "10";
  const borderOpacity = variant === "parent" ? "40" : "30";
  const isDraggable   = hasBothDates && !isUpdating;

  return (
    <div className="h-[44px] relative flex items-center">
      <div
        ref={barRef}
        className={[
          "absolute h-[36px] rounded-lg border flex items-center px-3 gap-2",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-all",
          variant === "parent" ? "border-[1.5px]" : "",
          isDraggable ? "cursor-grab active:cursor-grabbing group hover:shadow-md" : "",
          isDragging  ? "opacity-70 scale-[1.02] shadow-lg" : "",
          isUpdating  ? "animate-pulse" : "",
        ].join(" ")}
        style={{
          left:            `${initialLeft}px`,
          width:           `${initialWidth}px`,
          backgroundColor: `${task.color}${bgOpacity}`,
          borderColor:     `${task.color}${borderOpacity}`,
          zIndex:          isDragging ? 9999 : 10,
          willChange:      isDragging ? "left, width" : "auto",
          ...(isUpdating ? { pointerEvents: "none", cursor: "wait" } : {}),
        }}
        onMouseDown={(e) => isDraggable && handleMouseDown(e, task.taskId, "move")}
        onMouseEnter={() => {
          if (!isDragging && !isUpdating && barRef.current) {
            onHoverStart?.(task, barRef.current.getBoundingClientRect());
          }
        }}
        onMouseLeave={() => onHoverEnd?.()}
        onClick={(e) => {
          e.stopPropagation();
          if (!isUpdating) onClick?.(task);
        }}
      >
        {/* Shimmer while updating */}
        {isUpdating && (
          <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
            <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
          </div>
        )}

        {isUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: task.color }} />
        ) : (
          <div className="w-2 h-2 rounded-full shrink-0" style={dotStyle} />
        )}

        <span
          className={[
            "text-[12px] truncate transition-colors duration-300",
            variant === "parent" ? "font-semibold" : "font-medium",
            isUpdating ? "text-gray-500" : "text-gray-700",
          ].join(" ")}
        >
          {task.name}
        </span>

        {/* Resize handles — only when draggable */}
        {isDraggable && (
          <>
            <div
              className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, task.taskId, "resize-start")}
            />
            <div
              className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, task.taskId, "resize-end")}
            />
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default React.memo(GanttTaskRow, (prev, next) => {
  if (prev.isDragging    !== next.isDragging)    return false;
  if (prev.isUpdating    !== next.isUpdating)    return false;
  if (prev.variant       !== next.variant)       return false;
  if (prev.todayLeft     !== next.todayLeft)     return false;
  return (
    prev.task             === next.task             &&
    prev.draggingType     === next.draggingType     &&
    prev.getPosition      === next.getPosition      &&
    prev.handleMouseDown  === next.handleMouseDown  &&
    prev.optimisticUpdate === next.optimisticUpdate &&
    prev.onHoverStart     === next.onHoverStart     &&
    prev.onHoverEnd       === next.onHoverEnd       &&
    prev.onClick          === next.onClick
  );
});
