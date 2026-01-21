import React from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { DraggingTask, GanttLabel } from "../types";

interface GanttLabelRowProps {
  label: GanttLabel;
  draggingTask: DraggingTask | null;
  daysOffset: number;
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel: boolean) => void;
  optimisticUpdates: Map<string, { startTime: Date; endTime: Date }>;
}

const GanttLabelRow: React.FC<GanttLabelRowProps> = ({
  label,
  draggingTask,
  daysOffset,
  getPosition,
  handleMouseDown,
  optimisticUpdates,
}) => {
  return (
    <div className="h-[44px] relative flex items-center">
      {label.events.map((event) => {
        const taskId = `${label.labelId}-${event.eventId}`;
        const isDragging = draggingTask?.taskId === taskId && !!draggingTask?.isLabel;
        const draggingType = isDragging ? draggingTask?.type : null;
        const optimisticUpdate = optimisticUpdates.get(taskId);
        
        // Use optimistic update if available, otherwise use event data
        const baseStart = optimisticUpdate ? optimisticUpdate.startTime : new Date(event.activeFrom);
        const baseEnd = optimisticUpdate ? optimisticUpdate.endTime : new Date(event.activeTo);
        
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
          <div 
            key={taskId}
            className={`absolute h-[36px] rounded-lg border flex items-center px-4 gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] cursor-grab active:cursor-grabbing group transition-opacity ${isDragging ? "opacity-40" : "hover:shadow-md"}`}
            style={{ 
              left: `${left}px`,
              width: `${width}px`,
              backgroundColor: `${label.color}10`,
              borderColor: `${label.color}30`,
              zIndex: isDragging ? 50 : 10,
            }}
            onMouseDown={(e) => handleMouseDown(e, taskId, "move", true)}
          >
            <div 
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: label.color }}
            >
              {label?.icon ? React.createElement(getLibraryIcon(label.icon) || 'div', { className: "w-4 h-4", color: "white" }) : (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>
            <span className="text-[12px] font-medium text-gray-700 truncate">{label.name}</span>

            <div 
              className="absolute left-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-l-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-start", true)}
            />
            <div 
              className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-black/5 rounded-r-lg z-20"
              onMouseDown={(e) => handleMouseDown(e, taskId, "resize-end", true)}
            />
          </div>
        );
      })}
    </div>
  );
};

export default React.memo(GanttLabelRow);
