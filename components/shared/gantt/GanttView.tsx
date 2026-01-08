/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef } from "react";
import { useUpdateTaskDurationMutation } from "@/lib/api/projectsApi";
import { GanttViewProps } from "./types";
import { useGanttTimeline } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import GanttHeader from "./components/GanttHeader";
import GanttGrid from "./components/GanttGrid";
import GanttTaskRow from "./components/GanttTaskRow";
import GanttLabelRow from "./components/GanttLabelRow";

const GanttView: React.FC<GanttViewProps> = ({
  projectData,
  viewMode = "daily",
  scrollToToday = false,
}) => {
  const [updateTaskDuration] = useUpdateTaskDurationMutation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);

  const {
    timelineDates,
    timelineMonths,
    getPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(projectData, viewMode);

  const {
    draggingTask,
    daysOffset,
    handleMouseDown,
  } = useGanttInteractions(projectData, updateTaskDuration, expandTimelineIfNeeded);

  useEffect(() => {
    if (scrollToToday && scrollContainerRef.current) {
        const today = new Date();
        const left = getPosition(today) - 400;
        scrollContainerRef.current.scrollLeft = Math.max(0, left);
    }
  }, [scrollToToday, getPosition]);

  return (
    <div className="h-full w-full flex flex-col bg-white overflow-hidden select-none">
      <GanttHeader 
        timelineDates={timelineDates}
        timelineMonths={timelineMonths}
        headerScrollRef={headerScrollRef}
      />

      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-auto relative scrollbar-thin"
        onScroll={(e) => {
            if (headerScrollRef.current) {
                headerScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
            }
        }}
      >
        <GanttGrid timelineDates={timelineDates} />

        {projectData ? (
            <div className="relative pt-0 pb-20" style={{ width: `${timelineDates.length * 44}px` }}>
                {/* Project Row */}
                <div className="h-[44px] relative flex items-center">
                    <div 
                        className="absolute h-[36px] rounded-lg border flex items-center px-4 shadow-sm transition-all"
                        style={{ 
                            left: `${getPosition(projectData.project.startDate || new Date())}px`,
                            width: `${Math.max(100, (getPosition(projectData.project.endDate || new Date()) - getPosition(projectData.project.startDate || new Date())) + 44)}px`,
                            backgroundColor: `${projectData.project.status?.color || '#3B82F6'}15`,
                            borderColor: projectData.project.status?.color || '#3B82F6',
                            zIndex: 5,
                        }}
                    >
                        <span className="text-sm font-semibold truncate" style={{ color: projectData.project.status?.color || '#3B82F6' }}>
                            {projectData.project.name}
                        </span>
                    </div>
                </div>

                {/* Task Rows */}
                {projectData.tasks.map((task: any) => (
                    <GanttTaskRow 
                        key={task.taskId}
                        task={task}
                        isDragging={draggingTask?.taskId === task.taskId && !draggingTask?.isLabel}
                        daysOffset={daysOffset}
                        draggingType={draggingTask?.taskId === task.taskId ? draggingTask?.type : null}
                        getPosition={getPosition}
                        handleMouseDown={handleMouseDown}
                    />
                ))}

                {/* Label Event Rows */}
                {projectData.labels.map((label: any) => (
                    label.events.map((event: any) => (
                        <GanttLabelRow 
                            key={`${label.labelId}-${event.eventId}`}
                            label={label}
                            event={event}
                            isDragging={draggingTask?.taskId === `${label.labelId}-${event.eventId}` && !!draggingTask?.isLabel}
                            daysOffset={daysOffset}
                            draggingType={draggingTask?.taskId === `${label.labelId}-${event.eventId}` ? draggingTask?.type : null}
                            getPosition={getPosition}
                            handleMouseDown={handleMouseDown}
                        />
                    ))
                ))}
            </div>
        ) : (
            <div className="sticky top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
                <span className="text-gray-400 text-sm bg-white/80 px-4 py-2 rounded-full shadow-sm">
                    Select a project to view Gantt chart
                </span>
            </div>
        )}
      </div>
    </div>
  );
};

export default GanttView;