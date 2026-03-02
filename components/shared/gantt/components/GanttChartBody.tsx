import React from "react";
import GanttGrid from "./GanttGrid";
import GanttTaskRow from "./GanttTaskRow";
import GanttLabelRow from "./GanttLabelRow";
import { GanttData, DraggingTask, GanttTask, GanttLabel, GanttLabelEvent } from "../types";

export interface GanttRow {
  type: 'project' | 'task' | 'labelEvent';
  data: GanttData['project'] | GanttTask | { label: GanttLabel; event: GanttLabelEvent };
}

interface GanttChartBodyProps {
  flattenedRows: GanttRow[];
  timelineDates: Date[];
  getPosition: (date: string | Date) => number;
  handleMouseDown: (e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel?: boolean) => void;
  draggingTask: DraggingTask | null;
  processingIds: Set<string>;
  optimisticUpdates: Map<string, { startTime: Date; endTime: Date }>;
  setSelectedTaskForDetail: (task: GanttTask) => void;
  setSelectedEventForDetail: (detail: { label: GanttLabel; event: GanttLabelEvent }) => void;
  projectBarStyle: React.CSSProperties;
  projectTitleStyle: React.CSSProperties;
  rowHeight: number;
  visibleRange: { start: number; end: number };
  minHeight?: number;
}

const GanttChartBody: React.FC<GanttChartBodyProps> = ({
  flattenedRows,
  timelineDates,
  getPosition,
  handleMouseDown,
  draggingTask,
  processingIds,
  optimisticUpdates,
  setSelectedTaskForDetail,
  setSelectedEventForDetail,
  projectBarStyle,
  projectTitleStyle,
  rowHeight,
  visibleRange,
  minHeight,
}) => {
  //console.log("🎨 [Render] GanttChartBody");
  const visibleRows = flattenedRows.slice(visibleRange.start, visibleRange.end);
  const paddingTop = visibleRange.start * rowHeight;

  return (
    <div 
      className="relative" 
      style={{ 
        width: `${timelineDates.length * 44}px`,
        height: `${flattenedRows.length * rowHeight}px`,
        minHeight: minHeight ? `${minHeight}px` : '100%',
        paddingTop: `${paddingTop}px`
      }}
    >
      <GanttGrid timelineDates={timelineDates} />

      {visibleRows.map((row) => {
        if (row.type === 'project') {
          const project = row.data as GanttData['project'];
          return (
            <div key="project" className="h-[44px] relative flex items-center">
              <div 
                className="absolute h-[36px] rounded-lg border flex items-center px-4 shadow-sm transition-all"
                style={projectBarStyle}
              >
                <span className="text-sm font-semibold truncate" style={projectTitleStyle}>
                  {project?.name}
                </span>
              </div>
            </div>
          );
        }

        if (row.type === 'task') {
          const task = row.data as GanttTask;
          return (
            <GanttTaskRow 
              key={task?.taskId}
              task={task}
              isDragging={draggingTask?.taskId === task?.taskId && !draggingTask?.isLabel}
              isUpdating={processingIds.has(task?.taskId)}
              getPosition={getPosition}
              handleMouseDown={handleMouseDown}
              onDoubleClick={(t) => setSelectedTaskForDetail(t)}
              optimisticUpdate={optimisticUpdates.get(task?.taskId)}
            />
          );
        }

        if (row.type === 'labelEvent') {
          const { label, event } = row.data as { label: GanttLabel; event: GanttLabelEvent };
          const uniqueId = `${label.labelId}___${event.eventId}`;
          return (
            <GanttLabelRow 
              key={uniqueId}
              label={label}
              event={event}
              draggingTask={draggingTask}
              isUpdating={processingIds.has(uniqueId)}
              getPosition={getPosition}
              handleMouseDown={handleMouseDown}
              onDetailOpen={(l, e) => setSelectedEventForDetail({ label: l, event: e })}
              optimisticUpdate={optimisticUpdates.get(uniqueId)}
            />
          );
        }

        return null;
      })}
    </div>
  );
};

export default React.memo(GanttChartBody);
