import React, { useMemo } from "react";
import { GanttTask } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "../hooks/useGanttTimeline";

interface GanttTaskRowProps {
  task: GanttTask;
  isDragging: boolean;
  daysOffset: number;
  draggingType?: "move" | "resize-start" | "resize-end" | null;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end") => void;
  onDoubleClick?: (task: GanttTask) => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
}

const GanttTaskRow: React.FC<GanttTaskRowProps> = ({
  task,
  isDragging,
  daysOffset,
  draggingType,
  getPosition,
  handleMouseDown,
  onDoubleClick,
  optimisticUpdate,
}) => {


  // Use normalized dates to prevent timezone rollovers
  const baseStart = optimisticUpdate ? normalizeDate(optimisticUpdate.startTime) : normalizeDate(task.startTime);
  const baseEnd = optimisticUpdate ? normalizeDate(optimisticUpdate.endTime) : normalizeDate(task.endTime);
  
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
    backgroundColor: `${task?.color}10`,
    borderColor: `${task?.color}30`,
    zIndex: isDragging ? 50 : 10,
  }), [left, width, task.color, isDragging]);

  const dotStyle = useMemo(() => ({ backgroundColor: task.color }), [task.color]);

  return (
    <div className="h-[44px] relative flex items-center">
      <div 
        className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-opacity ${isDragging ? "opacity-40" : "hover:shadow-md"}`}
        style={containerStyle}
        onMouseDown={(e) => handleMouseDown(e, task?.taskId, "move")}
        onDoubleClick={() => onDoubleClick?.(task)}
      >
        <div className="w-2.0 h-2.0 rounded-full shrink-0" style={dotStyle} />
        <span className="text-[12px] font-medium text-gray-700 truncate">{task?.name}</span>
        
        <div 
          className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20 group-hover:block"
          onMouseDown={(e) => handleMouseDown(e, task.taskId, "resize-start")}
        />
        <div 
          className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20 group-hover:block"
          onMouseDown={(e) => handleMouseDown(e, task?.taskId, "resize-end")}
        />
      </div>
    </div>
  );
};

export default React.memo(GanttTaskRow, (prev, next) => {
  // Only re-render if:
  // 1. Any prop other than daysOffset changes
  // 2. It is currently being dragged OR its dragging status changed
  if (prev.isDragging !== next.isDragging) return false;
  if (next.isDragging) return prev.daysOffset === next.daysOffset;
  
  return (
    prev.task === next.task &&
    prev.draggingType === next.draggingType &&
    prev.getPosition === next.getPosition &&
    prev.handleMouseDown === next.handleMouseDown &&
    prev.optimisticUpdate === next.optimisticUpdate
  );
});
