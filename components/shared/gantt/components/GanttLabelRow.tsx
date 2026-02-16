import React, { useMemo } from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { DraggingTask, GanttLabel, GanttLabelEvent } from "../types";
import { Loader2 } from "lucide-react";

interface GanttLabelRowProps {
  label: GanttLabel;
  event: GanttLabelEvent;
  draggingTask: DraggingTask | null;
  isUpdating?: boolean;
  daysOffset: number;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel: boolean) => void;
  onDetailOpen?: (label: GanttLabel, event: GanttLabelEvent) => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
}

const GanttLabelRow: React.FC<GanttLabelRowProps> = ({
  label,
  event,
  draggingTask,
  isUpdating,
  daysOffset,
  getPosition,
  handleMouseDown,
  onDetailOpen,
  optimisticUpdate,
}) => {
  const taskId = `${label.labelId}___${event.eventId}`;
  const isDragging = draggingTask?.taskId === taskId && !!draggingTask?.isLabel;
  const draggingType = isDragging ? draggingTask?.type : null;
  
  // Use normalized dates to prevent timezone rollovers
  const baseStart = optimisticUpdate ? normalizeDate(optimisticUpdate.startTime) : normalizeDate(event.activeFrom);
  const baseEnd = optimisticUpdate ? normalizeDate(optimisticUpdate.endTime) : normalizeDate(event.activeTo);
  
  const currentStart = new Date(baseStart || new Date());
  const currentEnd = new Date(baseEnd || new Date());

  if (isDragging) {
    if (draggingType === "move") {
      currentStart.setDate(currentStart.getDate() + daysOffset);
      currentEnd.setDate(currentEnd.getDate() + daysOffset);
    } else if (draggingType === "resize-start") {
      currentStart.setDate(currentStart.getDate() + daysOffset);
      if (currentStart >= currentEnd) currentStart.setDate(currentEnd.getDate() - 1);
    } else if (draggingType === "resize-end") {
      currentEnd.setDate(currentEnd.getDate() + daysOffset);
      if (currentEnd <= currentStart) currentEnd.setDate(currentStart.getDate() + 1);
    }
  }

  const left = getPosition(currentStart);
  // Width calculation: (Days between end and start) + 1 column to make it inclusive
  const daysDiff = Math.abs(currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24);
  const width = (Math.round(daysDiff) + 1) * COLUMN_WIDTH;

  // Memoize style object to prevent unnecessary re-renders of children
  const containerStyle = useMemo(() => ({ 
    left: `${left}px`,
    width: `${width}px`,
    backgroundColor: isUpdating ? `${label.color}15` : `${label.color}10`,
    borderColor: isUpdating ? `${label.color}40` : `${label.color}30`,
    zIndex: isDragging ? 50 : 10,
    ...(isUpdating ? { 
        pointerEvents: 'none' as const,
        cursor: 'wait' as const,
        backdropFilter: 'blur(1px)',
    } : {})
  }), [left, width, label.color, isDragging, isUpdating]);

  const innerCircleStyle = useMemo(() => ({ backgroundColor: label.color }), [label.color]);

  const IconComponent = useMemo(() => {
    if (!label.icon) return null;
    return getLibraryIcon(label.icon);
  }, [label.icon]);

  return (
    <div className="h-[44px] relative flex items-center">
      <div 
        className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-all duration-300 ${isDragging ? "opacity-40" : "hover:shadow-md"} ${isUpdating ? "animate-pulse" : ""}`}
        style={containerStyle}
        onMouseDown={(e) => !isUpdating && handleMouseDown(e, taskId, "move", true)}
        onDoubleClick={(e) => {
          if (isUpdating) return;
          e.stopPropagation();
          onDetailOpen?.(label, event);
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
  // Only re-render if:
  // 1. Any prop other than daysOffset changes
  // 2. It is currently being dragged OR its dragging status changed
  const taskId = `${next.label.labelId}___${next.event.eventId}`;
  const nextIsDragging = next.draggingTask?.taskId === taskId && !!next.draggingTask?.isLabel;
  const prevIsDragging = prev.draggingTask?.taskId === taskId && !!prev.draggingTask?.isLabel;

  if (prevIsDragging !== nextIsDragging) return false;
  if (prev.isUpdating !== next.isUpdating) return false;
  if (nextIsDragging) return prev.daysOffset === next.daysOffset;
  
  return (
    prev.label === next.label &&
    prev.event === next.event &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.onDetailOpen === next.onDetailOpen &&
    prev.optimisticUpdate === next.optimisticUpdate
  );
});
