import React, { useMemo, useEffect, useRef } from "react";
import { GanttInteractionUpdate, GanttTooltipTarget, GanttTask, MS_PER_DAY } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT, GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";

const FALLBACK_DAYS = 10;

interface GanttTaskRowProps {
  taskId: string;
  name: string;
  startTime: string | Date | number;
  endTime: string | Date | number;
  color: string;
  variant?: "parent" | "child";
  getPosition: (date: string | Date | number) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel?: boolean) => void;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
  todayLeft: number;
  isLoading?: boolean;
}

const GanttTaskRow = ({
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
  isLoading = false,
}: GanttTaskRowProps) => {
  // console.log("GanttTaskRow Rendering")
  const barRef         = useRef<HTMLDivElement>(null);
  const shimmerRef     = useRef<HTMLDivElement>(null);
  const loaderRef      = useRef<HTMLDivElement>(null);
  const dotRef         = useRef<HTMLDivElement>(null);
  const rafIdRef       = useRef<number | null>(null);
  const isUpdatingRef  = useRef(false);

  // Stable base dates from task props (no optimistic override at render level)
  const baseStart = normalizeDate(startTime);
  const baseEnd   = normalizeDate(endTime);
  const hasBothDates = !!(baseStart && baseEnd);

  const initialLeft = useMemo(
    () => (baseStart ? getPosition(baseStart) : todayLeft),
    [baseStart, todayLeft, getPosition]
  );

  const initialWidth = useMemo(() => {
    if (baseStart && baseEnd) {
      const days = Math.abs(baseEnd.getTime() - baseStart.getTime()) / MS_PER_DAY;
      return (Math.round(days) + 1) * COLUMN_WIDTH;
    }
    return FALLBACK_DAYS * COLUMN_WIDTH;
  }, [baseStart, baseEnd]);

  // ── Row status: loading spinner + optimistic position — pure DOM, zero re-renders ──
  useEffect(() => {
    const onRowStatus = (e: Event) => {
      const { detail } = e as CustomEvent<GanttRowStatusDetail>;
      if (detail.id !== taskId) return;
      if (!barRef.current) return;

      isUpdatingRef.current = detail.isUpdating;

      if (detail.isUpdating) {
        // Apply optimistic position if provided
        if (detail.optimisticUpdate) {
          const { left, width, optimisticUpdate } = detail;
          const { startTime: optS, endTime: optE } = optimisticUpdate!;
          
          // Use absolute coordinates if provided (bypasses stale getPosition)
          if (left !== undefined && width !== undefined) {
            barRef.current.style.left  = `${left}px`;
            barRef.current.style.width = `${width}px`;
          } else {
            // Fallback to local getPosition (less precise if timeline expanded)
            const optStart = normalizeDate(optS);
            const optEnd   = normalizeDate(optE);
            if (optStart && optEnd) {
              const newLeft  = getPosition(optStart);
              const days     = Math.abs(optEnd.getTime() - optStart.getTime()) / MS_PER_DAY;
              const newWidth = (Math.round(days) + 1) * COLUMN_WIDTH;
              barRef.current.style.left  = `${newLeft}px`;
              barRef.current.style.width = `${newWidth}px`;
            }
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
          const restoreStart = normalizeDate(startTime);
          const restoreEnd   = normalizeDate(endTime);
          if (restoreStart) barRef.current.style.left  = `${getPosition(restoreStart)}px`;
          if (restoreStart && restoreEnd) {
            const days = Math.abs(restoreEnd.getTime() - restoreStart.getTime()) / MS_PER_DAY;
            barRef.current.style.width = `${(Math.round(days) + 1) * COLUMN_WIDTH}px`;
          }
        }
      }
    };

    window.addEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
    return () => window.removeEventListener(GANTT_ROW_STATUS_EVENT, onRowStatus);
  }, [taskId, startTime, endTime, getPosition]);

  // ── Live drag/resize updates + visual drag state — all pure DOM, zero re-renders ──
  useEffect(() => {
    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== taskId || detail.isLabel) return;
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
        const newStartTs = baseStart.getTime() + offset * MS_PER_DAY;
        const newEndTs   = baseEnd.getTime() + offset * MS_PER_DAY;
        
        let finalStartTs = newStartTs;
        let finalEndTs   = newEndTs;

        if (type === "resize-start") {
          finalEndTs = baseEnd.getTime();
          if (finalStartTs >= finalEndTs) finalStartTs = finalEndTs - MS_PER_DAY;
        } else if (type === "resize-end") {
          finalStartTs = baseStart.getTime();
          if (finalEndTs <= finalStartTs) finalEndTs = finalStartTs + MS_PER_DAY;
        }

        const newLeft  = getPosition(finalStartTs);
        const days     = Math.abs(finalEndTs - finalStartTs) / MS_PER_DAY;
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
  }, [taskId, baseStart, baseEnd, getPosition]);

  const dotStyle = useMemo(() => ({ backgroundColor: color }), [color]);

  const bgOpacity     = variant === "parent" ? "60" : "20";
  const borderOpacity = variant === "parent" ? "85" : "40";
  const isDraggable   = hasBothDates && variant !== "parent";

  const taskForTooltip: GanttTask = useMemo(() => ({
    taskId, name, startTime, endTime, color
  }), [taskId, name, startTime, endTime, color]);

  const tooltipTarget: GanttTooltipTarget = useMemo(
    () => ({ kind: "task", task: taskForTooltip }),
    [taskForTooltip]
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
          backgroundColor: `${color}${bgOpacity}`,
          borderColor:     `${color}${borderOpacity}`,
          zIndex:          10,
          willChange:      "transform", // optimization for animations
          animation:       isLoading ? "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite" : "",
          pointerEvents:   isLoading ? "none" : undefined,
          cursor:          isLoading ? "wait" : (isDraggable ? "cursor-grab group hover:shadow-md" : (variant === "parent" ? "cursor-default" : "")),
        }}
        onMouseDown={(e) => isDraggable && handleMouseDown(e, taskId, "move", false)}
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
          style={{ display: isLoading ? "block" : "none" }}
        >
          <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        </div>

        {/* Loader — hidden by default, shown via DOM in onRowStatus OR via prop */}
        <div
          ref={loaderRef}
          className="items-center justify-center w-4 h-4 shrink-0"
          style={{ display: isLoading ? "flex" : "none" }}
        >
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: color }} />
        </div>

        {/* Dot — visible by default, hidden during loading */}
        <div
          ref={dotRef}
          className="w-2 h-2 rounded-full shrink-0"
          style={{ ...dotStyle, display: isLoading ? "none" : "" }}
        />

        <span
          className={[
            " truncate",
            variant === "parent" ? "font-semibold text-[14px]" : "font-medium text-[12px]",
            "text-gray-700",
          ].join(" ")}
        >
          {name}
        </span>

        {isDraggable && (
          <>
            <div
              className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-start", false)}
            />
            <div
              className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-end", false)}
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
  return (
    prev.taskId === next.taskId &&
    prev.name === next.name &&
    prev.startTime === next.startTime &&
    prev.endTime === next.endTime &&
    prev.color === next.color &&
    prev.variant === next.variant &&
    prev.todayLeft === next.todayLeft &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.onHoverStart === next.onHoverStart &&
    prev.onHoverEnd === next.onHoverEnd &&
    prev.onClick === next.onClick
  );
});
