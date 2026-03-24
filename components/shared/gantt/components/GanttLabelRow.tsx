import React, { useMemo, useEffect, useRef } from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { GanttLabel, GanttLabelEvent, GanttInteractionUpdate, GanttTooltipTarget } from "../types";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT, GANTT_ROW_STATUS_EVENT, GanttRowStatusDetail } from "../hooks/useGanttInteractions";

interface GanttLabelRowProps {
  label:  GanttLabel;
  event:  GanttLabelEvent;
  getPosition:     (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "resize-start" | "resize-end" | "move", isLabel: boolean) => void;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?:   () => void;
  onClick?:      (target: GanttTooltipTarget) => void;
}

const GanttLabelRow = ({
  label,
  event,
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
}: GanttLabelRowProps) => {
  // console.log("GanttLabelRow Rendering")
  const taskId       = `${label.labelId}___${event.eventId}`;
  const barRef       = useRef<HTMLDivElement>(null);
  const shimmerRef   = useRef<HTMLDivElement>(null);
  const loaderRef    = useRef<HTMLDivElement>(null);
  const iconAreaRef  = useRef<HTMLDivElement>(null);
  const rafIdRef     = useRef<number | null>(null);
  const isUpdatingRef = useRef(false);

  const baseStart = normalizeDate(event.activeFrom);
  const baseEnd   = normalizeDate(event.activeTo);

  const currentStart = useMemo(() => new Date(baseStart || new Date()), [baseStart]);
  const currentEnd   = useMemo(() => new Date(baseEnd   || new Date()), [baseEnd]);

  const initialLeft  = getPosition(currentStart);
  const daysDiff     = Math.abs(currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24);
  const initialWidth = (Math.round(daysDiff) + 1) * COLUMN_WIDTH;

  // ── Row status: loading + optimistic position — pure DOM, zero re-renders ──
  useEffect(() => {
    const onRowStatus = (e: Event) => {
      const { detail } = e as CustomEvent<GanttRowStatusDetail>;
      if (detail.id !== taskId) return;
      if (!barRef.current) return;

      isUpdatingRef.current = detail.isUpdating;

      if (detail.isUpdating) {
        // Apply optimistic position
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
          const restoreStart = normalizeDate(event.activeFrom);
          const restoreEnd   = normalizeDate(event.activeTo);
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
  }, [taskId, event.activeFrom, event.activeTo, getPosition]);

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
        if (!barRef.current) return;

        const { offset, type } = detail;
        const newStart = new Date(currentStart);
        const newEnd   = new Date(currentEnd);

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
  }, [taskId, currentStart, currentEnd, getPosition]);

  const containerStyle = useMemo(() => ({
    left:            `${initialLeft}px`,
    width:           `${initialWidth}px`,
    backgroundColor: `${label.color}10`,
    borderColor:     `${label.color}30`,
    zIndex:          10,
  }), [initialLeft, initialWidth, label.color]);

  const innerCircleStyle = useMemo(() => ({ backgroundColor: label.color }), [label.color]);

  const IconComponent = useMemo(() => {
    if (!label.icon) return null;
    return getLibraryIcon(label.icon);
  }, [label.icon]);

  const tooltipTarget: GanttTooltipTarget = useMemo(
    () => ({ kind: "event", label, event }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [label.labelId, label.name, label.color, label.icon, event.eventId, event.activeFrom, event.activeTo]
  );

  return (
    <div className="h-[44px] relative flex items-center">
      <div
        ref={barRef}
        className={[
          "absolute h-[36px] rounded-lg border flex items-center px-4 gap-2",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab group hover:shadow-md transition-shadow",
        ].join(" ")}
        style={containerStyle}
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
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: label.color }} />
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
          {label?.name}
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
  if (prev.getPosition      !== next.getPosition)      return false;
  if (prev.handleMouseDown  !== next.handleMouseDown)  return false;
  if (prev.onHoverStart     !== next.onHoverStart)     return false;
  if (prev.onHoverEnd       !== next.onHoverEnd)       return false;
  if (prev.onClick          !== next.onClick)          return false;

  return (
    prev.label.labelId    === next.label.labelId    &&
    prev.label.name       === next.label.name       &&
    prev.label.color      === next.label.color      &&
    prev.label.icon       === next.label.icon       &&
    prev.event.eventId    === next.event.eventId    &&
    prev.event.activeFrom === next.event.activeFrom &&
    prev.event.activeTo   === next.event.activeTo
  );
});
