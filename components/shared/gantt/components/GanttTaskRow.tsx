import React, { useMemo, useEffect, useRef } from "react";
import { GanttTask, GanttInteractionUpdate } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";
import { Loader2 } from "lucide-react";
import { GANTT_INTERACTION_EVENT } from "../hooks/useGanttInteractions";

interface GanttTaskRowProps {
  task: GanttTask;
  isDragging: boolean;
  isUpdating?: boolean;
  draggingType?: "move" | "resize-start" | "resize-end" | null;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end") => void;
  onDoubleClick?: (task: GanttTask) => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
}

const GanttTaskRow = ({
  task,
  isDragging,
  isUpdating,
  getPosition,
  handleMouseDown,
  onDoubleClick,
  optimisticUpdate,
}: GanttTaskRowProps) => {
  console.log("GanttTaskRow", GanttTaskRow);
  const barRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);

  // Use normalized dates to prevent timezone rollovers
  const baseStart = optimisticUpdate ? normalizeDate(optimisticUpdate.startTime) : normalizeDate(task.startTime);
  const baseEnd = optimisticUpdate ? normalizeDate(optimisticUpdate.endTime) : normalizeDate(task.endTime);
  
  const currentStart = useMemo(() => new Date(baseStart || new Date()), [baseStart]);
  const currentEnd = useMemo(() => new Date(baseEnd || new Date()), [baseEnd]);

  const initialLeft = getPosition(currentStart);
  const daysDiff = Math.abs(currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24);
  const initialWidth = (Math.round(daysDiff) + 1) * COLUMN_WIDTH;

  useEffect(() => {
    const onUpdate = (e: Event) => {
      const { detail } = e as CustomEvent<GanttInteractionUpdate>;
      if (detail.activeId !== task.taskId || detail.isLabel) return;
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
  }, [task.taskId, currentStart, currentEnd, getPosition]);

  // Memoize style object to prevent unnecessary re-renders of children
  const containerStyle = useMemo(() => ({ 
    left: `${initialLeft}px`,
    width: `${initialWidth}px`,
    backgroundColor: isUpdating ? `${task?.color}15` : `${task?.color}10`,
    borderColor: isUpdating ? `${task?.color}40` : `${task?.color}30`,
    zIndex: isDragging ? 9999 : 10,
    willChange: isDragging ? "left, width" : "auto",
    ...(isUpdating ? { 
        pointerEvents: 'none' as const,
        cursor: 'wait' as const,
        backdropFilter: 'blur(1px)',
    } : {})
  }), [initialLeft, initialWidth, task.color, isDragging, isUpdating]);

  const dotStyle = useMemo(() => ({ backgroundColor: task.color }), [task.color]);

  return (
    <div className="h-[44px] relative flex items-center">
      <div 
        ref={barRef}
        className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-all duration-300 ${isDragging ? "opacity-70 scale-[1.02] shadow-lg" : "hover:shadow-md"} ${isUpdating ? "animate-pulse" : ""}`}
        style={containerStyle}
        onMouseDown={(e) => !isUpdating && handleMouseDown(e, task?.taskId, "move")}
        onDoubleClick={() => !isUpdating && onDoubleClick?.(task)}
      >
        {/* Shimmer Effect */}
        {isUpdating && (
          <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
            <div className="w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
          </div>
        )}

        {isUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: task.color }} />
        ) : (
          <div className="w-2.0 h-2.0 rounded-full shrink-0" style={dotStyle} />
        )}
        
        <span className={`text-[12px] font-medium truncate transition-colors duration-300 ${isUpdating ? "text-gray-500" : "text-gray-700"}`}>
          {task?.name}
        </span>
        
        {!isUpdating && (
          <>
            <div 
              className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20 group-hover:block"
              onMouseDown={(e) => handleMouseDown(e, task.taskId, "resize-start")}
            />
            <div 
              className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20 group-hover:block"
              onMouseDown={(e) => handleMouseDown(e, task?.taskId, "resize-end")}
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

export default React.memo(GanttTaskRow, (prev, next) => {
  if (prev.isDragging !== next.isDragging) return false;
  if (prev.isUpdating !== next.isUpdating) return false;
  
  return (
    prev.task === next.task &&
    prev.draggingType === next.draggingType &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.optimisticUpdate === next.optimisticUpdate
  );
});
