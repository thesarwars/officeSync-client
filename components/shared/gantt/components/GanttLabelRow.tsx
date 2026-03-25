import React, { useMemo, useEffect, useRef } from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { GanttLabel, GanttLabelEvent, GanttInteractionUpdate, GanttTooltipTarget, MS_PER_DAY } from "../types";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT, GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";

interface GanttLabelRowProps {
  labelId: string;
  name: string;
  color: string;
  icon?: string;
  eventId: string;
  activeFrom: string | Date | number;
  activeTo: string | Date | number;
  getPosition:     (date: string | Date | number) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "resize-start" | "resize-end" | "move", isLabel: boolean) => void;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?:   () => void;
  onClick?:      (target: GanttTooltipTarget) => void;
}

const GanttLabelRow = ({
  labelId,
  name,
  color,
  icon,
  eventId,
  activeFrom,
  activeTo,
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
}: GanttLabelRowProps) => {
  // console.log("GanttLabelRow Rendering")
  const taskId       = `${labelId}___${eventId}`;
  const barRef       = useRef<HTMLDivElement>(null);
  const shimmerRef   = useRef<HTMLDivElement>(null);
  const loaderRef    = useRef<HTMLDivElement>(null);
  const iconAreaRef  = useRef<HTMLDivElement>(null);
  const rafIdRef     = useRef<number | null>(null);
  const isUpdatingRef = useRef(false);

  const baseStart = normalizeDate(activeFrom);
  const baseEnd   = normalizeDate(activeTo);

  const initialLeft  = useMemo(() => baseStart ? getPosition(baseStart) : 0, [baseStart, getPosition]);
  const daysDiff     = useMemo(() => (baseStart && baseEnd) ? Math.abs(baseEnd.getTime() - baseStart.getTime()) / MS_PER_DAY : 0, [baseStart, baseEnd]);
  const initialWidth = (Math.round(daysDiff) + 1) * COLUMN_WIDTH;

  // ── Row status: loading + optimistic position — pure DOM, zero re-renders ──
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
          
          // Use absolute coordinates if provided (bypasses stale getPosition)
          if (left !== undefined && width !== undefined) {
            barRef.current.style.left  = `${left}px`;
            barRef.current.style.width = `${width}px`;
          } else {
            // Fallback to local getPosition (less precise if timeline expanded)
            const { startTime: optS, endTime: optE } = optimisticUpdate!;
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
        barRef.current.style.animation     = "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite";
        barRef.current.style.pointerEvents = "none";
        barRef.current.style.cursor        = "wait";
        if (shimmerRef.current)  shimmerRef.current.style.display = "block";
        if (loaderRef.current)   loaderRef.current.style.display  = "flex";
        if (iconAreaRef.current) iconAreaRef.current.style.display = "none";
      } else {
        barRef.current.style.animation     = "";
        barRef.current.style.pointerEvents = "";
        barRef.current.style.cursor        = "";
        if (shimmerRef.current)  shimmerRef.current.style.display = "none";
        if (loaderRef.current)   loaderRef.current.style.display  = "none";
        if (iconAreaRef.current) iconAreaRef.current.style.display = "";

        // Restore position from event props
        if (detail.optimisticUpdate === null) {
          const restoreStart = normalizeDate(activeFrom);
          const restoreEnd   = normalizeDate(activeTo);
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
  }, [taskId, activeFrom, activeTo, getPosition]);

  // ── Live drag/resize updates + visual drag state — all pure DOM, zero re-renders ──
  useEffect(() => {
    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== taskId || !detail.isLabel) return;
      if (!barRef.current) return;

      if (detail.phase === "dragStart") {
        barRef.current.style.opacity    = "0.7";
        barRef.current.style.transform  = "scale(1.02)";
        barRef.current.style.boxShadow  = "0 10px 15px -3px rgb(0 0 0 / 0.15)";
        barRef.current.style.zIndex     = "9999";
        barRef.current.style.willChange = "left, width";
        barRef.current.style.cursor     = "grabbing";
        return;
      }

      if (detail.phase === "dragEnd") {
        barRef.current.style.opacity    = "";
        barRef.current.style.transform  = "";
        barRef.current.style.boxShadow  = "";
        barRef.current.style.zIndex     = "10";
        barRef.current.style.willChange = "auto";
        barRef.current.style.cursor     = "";
        return;
      }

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

  const innerCircleStyle = useMemo(() => ({ backgroundColor: color }), [color]);

  const IconComponent = useMemo(() => {
    if (!icon) return null;
    return getLibraryIcon(icon);
  }, [icon]);

  const labelObject: GanttLabel = useMemo(() => ({
    labelId, name, color, icon, events: []
  }), [labelId, name, color, icon]);

  const eventObject: GanttLabelEvent = useMemo(() => ({
    eventId, activeFrom, activeTo
  }), [eventId, activeFrom, activeTo]);

  const tooltipTarget: GanttTooltipTarget = useMemo(
    () => ({ kind: "event", label: labelObject, event: eventObject }),
    [labelObject, eventObject]
  );

  return (
    <div className="h-[44px] relative flex items-center">
      <div
        ref={barRef}
        className={[
          "absolute h-[36px] rounded-lg border flex items-center px-4 gap-2",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab group hover:shadow-md transition-shadow",
        ].join(" ")}
        style={{
          left:            `${initialLeft}px`,
          width:           `${initialWidth}px`,
          backgroundColor: `${color}10`,
          borderColor:     `${color}30`,
          zIndex:          10,
          willChange:      "transform",
        }}
        onMouseDown={(e) => !isUpdatingRef.current && handleMouseDown(e, taskId, "move", true)}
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
        {/* Shimmer — hidden by default */}
        <div
          ref={shimmerRef}
          className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none"
          style={{ display: "none" }}
        >
          <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        </div>

        {/* Loader — hidden by default */}
        <div
          ref={loaderRef}
          className="w-6 h-6 items-center justify-center shrink-0"
          style={{ display: "none" }}
        >
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: color }} />
        </div>

        {/* Icon area — visible by default, hidden during loading */}
        <div
          ref={iconAreaRef}
          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
          style={innerCircleStyle}
        >
          {IconComponent
            ? React.createElement(IconComponent, { className: "w-4 h-4", color: "white" })
            : <div className="w-2 h-2 rounded-full bg-white" />
          }
        </div>

        <span className="text-[12px] font-medium truncate text-gray-700">
          {name}
        </span>

        <div
          className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20"
          onMouseDown={(e) => handleMouseDown(e, taskId, "resize-start", true)}
        />
        <div
          className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20"
          onMouseDown={(e) => handleMouseDown(e, taskId, "resize-end", true)}
        />
      </div>

      <style jsx>{`
        @keyframes shimmer { 100% { transform: translateX(100%); } }
      `}</style>
    </div>
  );
};

export default React.memo(GanttLabelRow, (prev, next) => {
  return (
    prev.labelId === next.labelId &&
    prev.name === next.name &&
    prev.color === next.color &&
    prev.icon === next.icon &&
    prev.eventId === next.eventId &&
    prev.activeFrom === next.activeFrom &&
    prev.activeTo === next.activeTo &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.onHoverStart === next.onHoverStart &&
    prev.onHoverEnd === next.onHoverEnd &&
    prev.onClick === next.onClick
  );
});
