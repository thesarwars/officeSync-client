import React, { useMemo, useEffect, useRef } from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { DraggingTask, GanttLabel, GanttLabelEvent, GanttInteractionUpdate } from "../types";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT } from "../hooks/useGanttInteractions";

interface GanttLabelRowProps {
  label: GanttLabel;
  event: GanttLabelEvent;
  draggingTask: DraggingTask | null;
  isUpdating?: boolean;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "resize-start" | "resize-end" | "move", isLabel: boolean) => void;
  onHoverStart?: (label: GanttLabel, event: GanttLabelEvent, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (label: GanttLabel, event: GanttLabelEvent) => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
}

const GanttLabelRow = ({
  label,
  event,
  draggingTask,
  isUpdating,
  getPosition,
  handleMouseDown,
  onHoverStart,
  onHoverEnd,
  onClick,
  optimisticUpdate,
}: GanttLabelRowProps) => {
  // console.log("🎨 [Render] GanttLabelRow");
  const taskId = `${label.labelId}___${event.eventId}`;
  const barRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);

  const isDragging = draggingTask?.taskId === taskId && !!draggingTask?.isLabel;
  
  // Use normalized dates to prevent timezone rollovers
  const baseStart = optimisticUpdate ? normalizeDate(optimisticUpdate.startTime) : normalizeDate(event.activeFrom);
  const baseEnd = optimisticUpdate ? normalizeDate(optimisticUpdate.endTime) : normalizeDate(event.activeTo);
  
  const currentStart = useMemo(() => new Date(baseStart || new Date()), [baseStart]);
  const currentEnd = useMemo(() => new Date(baseEnd || new Date()), [baseEnd]);

  const initialLeft = getPosition(currentStart);
  const daysDiff = Math.abs(currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24);
  const initialWidth = (Math.round(daysDiff) + 1) * COLUMN_WIDTH;

  useEffect(() => {
    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== taskId || !detail.isLabel) return;
      if (!barRef.current) return;

      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);

      rafIdRef.current = requestAnimationFrame(() => {
        const offset = detail.offset;
        const type = detail.type;
        
        const newStart = new Date(currentStart);
        const newEnd = new Date(currentEnd);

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

        const newLeft = getPosition(newStart);
        const newDaysDiff = Math.abs(newEnd.getTime() - newStart.getTime()) / (1000 * 60 * 60 * 24);
        const newWidth = (Math.round(newDaysDiff) + 1) * COLUMN_WIDTH;

        if (barRef.current) {
          barRef.current.style.left = `${newLeft}px`;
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
  }, [taskId, currentStart, currentEnd, getPosition]);

  // Memoize style object to prevent unnecessary re-renders of children
  const containerStyle = useMemo(() => ({ 
    left: `${initialLeft}px`,
    width: `${initialWidth}px`,
    backgroundColor: isUpdating ? `${label.color}15` : `${label.color}10`,
    borderColor: isUpdating ? `${label.color}40` : `${label.color}30`,
    zIndex: isDragging ? 9999 : 10,
    willChange: isDragging ? "left, width" : "auto",
    ...(isUpdating ? { 
        pointerEvents: 'none' as const,
        cursor: 'wait' as const,
        backdropFilter: 'blur(1px)',
    } : {})
  }), [initialLeft, initialWidth, label.color, isDragging, isUpdating]);

  const innerCircleStyle = useMemo(() => ({ backgroundColor: label.color }), [label.color]);

  const IconComponent = useMemo(() => {
    if (!label.icon) return null;
    return getLibraryIcon(label.icon);
  }, [label.icon]);

  return (
    <div className="h-[44px] relative flex items-center">
      <div 
        ref={barRef}
        className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-all duration-300 ${isDragging ? "opacity-70 scale-[1.02] shadow-lg" : "hover:shadow-md"} ${isUpdating ? "animate-pulse" : ""}`}
        style={containerStyle}
        onMouseDown={(e) => !isUpdating && handleMouseDown(e, taskId, "move", true)}
        onMouseEnter={() => {
          if (!isDragging && !isUpdating && barRef.current) {
            onHoverStart?.(label, event, barRef.current.getBoundingClientRect());
          }
        }}
        onMouseLeave={() => onHoverEnd?.()}
        onClick={(e) => {
          e.stopPropagation();
          if (!isUpdating) onClick?.(label, event);
        }}
      >
        {/* Shimmer Effect */}
        {isUpdating && (
          <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
            <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
          </div>
        )}

        {isUpdating ? (
          <div className="w-6 h-6 flex items-center justify-center shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" style={{ color: label.color }} />
          </div>
        ) : (
          <div 
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
            style={innerCircleStyle}
          >
            {IconComponent ? (
              React.createElement(IconComponent, { className: "w-4 h-4", color: "white" })
            ) : (
              <div className="w-2 h-2 rounded-full bg-white" />
            )}
          </div>
        )}
        <span className={`text-[12px] font-medium truncate transition-colors duration-300 ${isUpdating ? "text-gray-500" : "text-gray-700"}`}>
          {label?.name}
        </span>

        {!isUpdating && (
          <>
            <div 
              className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-start", true)}
            />
            <div 
              className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-end", true)}
            />
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

export default React.memo(GanttLabelRow, (prev, next) => {
  const taskId = `${next.label.labelId}___${next.event.eventId}`;
  const nextIsDragging = next.draggingTask?.taskId === taskId && !!next.draggingTask?.isLabel;
  const prevIsDragging = prev.draggingTask?.taskId === taskId && !!prev.draggingTask?.isLabel;

  if (prevIsDragging !== nextIsDragging) return false;
  if (prev.isUpdating !== next.isUpdating) return false;
  
  return (
    prev.label === next.label &&
    prev.event === next.event &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.onHoverStart === next.onHoverStart &&
    prev.onHoverEnd === next.onHoverEnd &&
    prev.onClick === next.onClick &&
    prev.optimisticUpdate === next.optimisticUpdate
  );
});
