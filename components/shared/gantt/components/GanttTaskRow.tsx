import React, { useMemo, useEffect, useRef } from "react";
import { GanttTask, GanttInteractionUpdate, GanttTooltipTarget } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT, GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";

const FALLBACK_DAYS = 10;

interface GanttTaskRowProps {
  task: GanttTask;
  variant?: "parent" | "child";
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end") => void;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
  todayLeft: number;
}

const GanttTaskRow = ({
  task,
  variant = "child",
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
  todayLeft,
}: GanttTaskRowProps) => {
  // console.log("GanttTaskRow Rendering")
  const barRef         = useRef<HTMLDivElement>(null);
  const shimmerRef     = useRef<HTMLDivElement>(null);
  const loaderRef      = useRef<HTMLDivElement>(null);
  const dotRef         = useRef<HTMLDivElement>(null);
  const rafIdRef       = useRef<number | null>(null);
  const isUpdatingRef  = useRef(false);

  // Stable base dates from task props (no optimistic override at render level)
  const baseStart = normalizeDate(task.startTime);
  const baseEnd   = normalizeDate(task.endTime);
  const hasBothDates = !!(baseStart && baseEnd);

  const initialLeft = useMemo(
    () => (baseStart ? getPosition(baseStart) : todayLeft),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseStart, todayLeft]
  );

  const initialWidth = useMemo(() => {
    if (baseStart && baseEnd) {
      const days = Math.abs(baseEnd.getTime() - baseStart.getTime()) / (1000 * 60 * 60 * 24);
      return (Math.round(days) + 1) * COLUMN_WIDTH;
    }
    return FALLBACK_DAYS * COLUMN_WIDTH;
  }, [baseStart, baseEnd]);

  // ── Row status: loading spinner + optimistic position — pure DOM, zero re-renders ──
  useEffect(() => {
    const onRowStatus = (e: Event) => {
      const { detail } = e as CustomEvent<GanttRowStatusDetail>;
      if (detail.id !== task.taskId) return;
      if (!barRef.current) return;

      isUpdatingRef.current = detail.isUpdating;

      if (detail.isUpdating) {
        // Apply optimistic position if provided
        if (detail.optimisticUpdate) {
          const { startTime, endTime } = detail.optimisticUpdate;
          const optStart = normalizeDate(startTime);
          const optEnd   = normalizeDate(endTime);
          if (optStart && optEnd) {
            const newLeft  = getPosition(optStart);
            const days     = Math.abs(optEnd.getTime() - optStart.getTime()) / (1000 * 60 * 60 * 24);
            const newWidth = (Math.round(days) + 1) * COLUMN_WIDTH;
            barRef.current.style.left  = `${newLeft}px`;
            barRef.current.style.width = `${newWidth}px`;
          }
        }
        // Show shimmer + spinner
        barRef.current.style.animation    = "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite";
        barRef.current.style.pointerEvents = "none";
        barRef.current.style.cursor        = "wait";
        if (shimmerRef.current)  shimmerRef.current.style.display = "block";
        if (loaderRef.current)   loaderRef.current.style.display  = "flex";
        if (dotRef.current)      dotRef.current.style.display     = "none";
      } else {
        // Clear loading styles
        barRef.current.style.animation    = "";
        barRef.current.style.pointerEvents = "";
        barRef.current.style.cursor        = "";
        if (shimmerRef.current)  shimmerRef.current.style.display = "none";
        if (loaderRef.current)   loaderRef.current.style.display  = "none";
        if (dotRef.current)      dotRef.current.style.display     = "";

        // Restore position from task props (server has responded; optimistic done)
        if (detail.optimisticUpdate === null) {
          const restoreStart = normalizeDate(task.startTime);
          const restoreEnd   = normalizeDate(task.endTime);
          if (restoreStart) barRef.current.style.left  = `${getPosition(restoreStart)}px`;
          if (restoreStart && restoreEnd) {
            const days = Math.abs(restoreEnd.getTime() - restoreStart.getTime()) / (1000 * 60 * 60 * 24);
            barRef.current.style.width = `${(Math.round(days) + 1) * COLUMN_WIDTH}px`;
          }
        }
      }
    };

    window.addEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
    return () => window.removeEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
  }, [task.taskId, task.startTime, task.endTime, getPosition]);

  // ── Live drag/resize updates + visual drag state — all pure DOM, zero re-renders ──
  useEffect(() => {
    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== task.taskId || detail.isLabel) return;
      if (!barRef.current) return;

      // ── dragStart: apply visual feedback via inline styles ────────────────
      if (detail.phase === "dragStart") {
        barRef.current.style.opacity   = "0.7";
        barRef.current.style.transform = "scale(1.02)";
        barRef.current.style.boxShadow = "0 10px 15px -3px rgb(0 0 0 / 0.15)";
        barRef.current.style.zIndex    = "9999";
        barRef.current.style.willChange = "left, width";
        barRef.current.style.cursor    = "grabbing";
        return;
      }

      // ── dragEnd: remove visual feedback ───────────────────────────────────
      if (detail.phase === "dragEnd") {
        barRef.current.style.opacity    = "";
        barRef.current.style.transform  = "";
        barRef.current.style.boxShadow  = "";
        barRef.current.style.zIndex     = "10";
        barRef.current.style.willChange = "auto";
        barRef.current.style.cursor     = "";
        return;
      }

      // ── position update: move/resize the bar ─────────────────────────────
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = requestAnimationFrame(() => {
        if (!barRef.current || !baseStart || !baseEnd) return;

        const { offset, type } = detail;
        const newStart = new Date(baseStart);
        const newEnd   = new Date(baseEnd);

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
        const days     = Math.abs(newEnd.getTime() - newStart.getTime()) / (1000 * 60 * 60 * 24);
        const newWidth = (Math.round(days) + 1) * COLUMN_WIDTH;

        barRef.current.style.left  = `${newLeft}px`;
        barRef.current.style.width = `${newWidth}px`;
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

  const bgOpacity     = variant === "parent" ? "40" : "15";
  const borderOpacity = variant === "parent" ? "65" : "35";
  const isDraggable   = hasBothDates && variant !== "parent";

  const tooltipTarget: GanttTooltipTarget = useMemo(
    () => ({ kind: "task", task }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [task.taskId, task.name, task.startTime, task.endTime, task.color]
  );

  return (
    <div className="h-[44px] relative flex items-center">
      <div
        ref={barRef}
        className={[
          "absolute h-[36px] rounded-lg border flex items-center px-3 gap-2",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-shadow",
          variant === "parent" ? "border-[1.5px]" : "",
          isDraggable ? "cursor-grab group hover:shadow-md" : (variant === "parent" ? "cursor-default" : ""),
        ].join(" ")}
        style={{
          left:            `${initialLeft}px`,
          width:           `${initialWidth}px`,
          backgroundColor: `${task.color}${bgOpacity}`,
          borderColor:     `${task.color}${borderOpacity}`,
          zIndex:          10,
        }}
        onMouseDown={(e) => isDraggable && handleMouseDown(e, task.taskId, "move")}
        onMouseEnter={() => {
          if (!isUpdatingRef.current && barRef.current) {
            onHoverStart?.(tooltipTarget, barRef.current.getBoundingClientRect());
          }
        }}
        onMouseLeave={() => onHoverEnd?.()}
        onClick={(e) => {
          e.stopPropagation();
          if (!isUpdatingRef.current) onClick?.(tooltipTarget);
        }}
      >
        {/* Shimmer — hidden by default, shown via DOM in onRowStatus */}
        <div
          ref={shimmerRef}
          className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none"
          style={{ display: "none" }}
        >
          <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        </div>

        {/* Loader — hidden by default, shown via DOM in onRowStatus */}
        <div
          ref={loaderRef}
          className="items-center justify-center w-4 h-4 shrink-0"
          style={{ display: "none" }}
        >
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: task.color }} />
        </div>

        {/* Dot — visible by default, hidden during loading */}
        <div
          ref={dotRef}
          className="w-2 h-2 rounded-full shrink-0"
          style={dotStyle}
        />

        <span
          className={[
            "text-[12px] truncate",
            variant === "parent" ? "font-semibold" : "font-medium",
            "text-gray-700",
          ].join(" ")}
        >
          {task.name}
        </span>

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
        @keyframes shimmer { 100% { transform: translateX(100%); } }
      `}</style>
    </div>
  );
};

export default React.memo(GanttTaskRow, (prev, next) => {
  if (prev.variant          !== next.variant)          return false;
  if (prev.todayLeft        !== next.todayLeft)         return false;
  if (prev.getPosition      !== next.getPosition)       return false;
  if (prev.handleMouseDown  !== next.handleMouseDown)   return false;
  if (prev.onHoverStart     !== next.onHoverStart)      return false;
  if (prev.onHoverEnd       !== next.onHoverEnd)        return false;
  if (prev.onClick          !== next.onClick)           return false;

  return (
    prev.task.taskId    === next.task.taskId    &&
    prev.task.name      === next.task.name      &&
    prev.task.startTime === next.task.startTime &&
    prev.task.endTime   === next.task.endTime   &&
    prev.task.color     === next.task.color
  );
});
