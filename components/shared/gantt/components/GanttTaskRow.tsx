import React from "react";
import { GanttTask } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";

interface GanttTaskRowProps {
  task: GanttTask;
  isDragging: boolean;
  daysOffset: number;
  draggingType?: "move" | "resize-start" | "resize-end" | null;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end") => void;
  optimisticUpdate?: { startTime: Date; endTime: Date };
}

const GanttTaskRow: React.FC<GanttTaskRowProps> = ({
  task,
  isDragging,
  daysOffset,
  draggingType,
  getPosition,
  handleMouseDown,
  optimisticUpdate,
}) => {
  // Use optimistic update if available, otherwise use task data
  const baseStart = optimisticUpdate ? optimisticUpdate.startTime : new Date(task.startTime);
  const baseEnd = optimisticUpdate ? optimisticUpdate.endTime : new Date(task.endTime);
  
  const currentStart = new Date(baseStart);
  const currentEnd = new Date(baseEnd);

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
  const width = Math.max(COLUMN_WIDTH, (getPosition(currentEnd) - left) + COLUMN_WIDTH);

  return (
    <div className="h-[44px] relative flex items-center">
      <div 
        className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-opacity ${isDragging ? "opacity-40" : "hover:shadow-md"}`}
        style={{ 
          left: `${left}px`,
          width: `${width}px`,
          backgroundColor: `${task?.color}10`,
          borderColor: `${task?.color}30`,
          zIndex: isDragging ? 50 : 10,
        }}
        onMouseDown={(e) => handleMouseDown(e, task?.taskId, "move")}
      >
        <div className="w-2.0 h-2.0 rounded-full shrink-0" style={{ backgroundColor: task?.color }} />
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

export default React.memo(GanttTaskRow);
