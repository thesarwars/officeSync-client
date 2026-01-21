/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo } from "react";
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
  externalScrollRef,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  isLoading,
  error,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  
  // Use external scroll ref if provided, otherwise use internal ref
  const activeScrollRef = externalScrollRef || scrollContainerRef;

  const {
    timelineRange,
    timelineDates,
    timelineMonths,
    getPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(projectData, viewMode);

  const {
    draggingTask,
    daysOffset,
    handleMouseDown,
    optimisticUpdates,
  } = useGanttInteractions(
    projectData,
    onUpdateTaskDuration as any,
    onUpdateLabelEvent as any,
    expandTimelineIfNeeded,
    activeScrollRef,
    { start: timelineRange.start, end: timelineRange.end }
  );

  useEffect(() => {
    const container = activeScrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollLeft = container.scrollLeft;
      
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      
      scrollRafRef.current = requestAnimationFrame(() => {
        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = scrollLeft;
        }
        scrollRafRef.current = null;
      });
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, [activeScrollRef]);

  const lastScrollToToday = useRef(false);

  useEffect(() => {
    // Only scroll if scrollToToday transitioned from false to true OR if it's true on record change
    if (scrollToToday && !lastScrollToToday.current && activeScrollRef.current) {
        const today = new Date();
        const left = getPosition(today) - 400;
        activeScrollRef.current.scrollLeft = Math.max(0, left);
    }
    lastScrollToToday.current = scrollToToday;
  }, [scrollToToday, getPosition, activeScrollRef]);

  const projectBarStyle = useMemo(() => {
    if (!projectData) return {};
    const start = projectData.project.startDate || new Date();
    const end = projectData.project.endDate || new Date();
    const color = projectData.project.status?.color || '#3B82F6';
    return {
      left: `${getPosition(start)}px`,
      width: `${Math.max(100, (getPosition(end) - getPosition(start)) + 44)}px`,
      backgroundColor: `${color}15`,
      borderColor: color,
      zIndex: 5,
    };
  }, [projectData, getPosition]);

  const projectTitleStyle = useMemo(() => {
    if (!projectData) return {};
    return { color: projectData.project.status?.color || '#3B82F6' };
  }, [projectData]);

  return (
    <div className="h-full w-full flex flex-col bg-white overflow-hidden select-none">
      <GanttHeader 
        timelineDates={timelineDates}
        timelineMonths={timelineMonths}
        headerScrollRef={headerScrollRef}
      />

      <div 
        ref={activeScrollRef}
        className="flex-1 relative overflow-auto scrollbar-thin"
      >
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px] z-50 transition-all pointer-events-none">
            <div className="flex flex-col items-center gap-3 bg-white/80 p-4 rounded-xl shadow-lg border border-gray-100">
              <div className="w-8 h-8 border-[3px] border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-600 font-semibold">Updating...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {!!error && !projectData && (
          <div className="sticky top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none z-40">
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 shadow-sm text-sm pointer-events-auto">
              Error loading Gantt data. Please try again.
            </div>
          </div>
        )}

        {projectData ? (
            <div className="relative pt-0 pb-20" style={{ width: `${timelineDates.length * 44}px` }}>
                <GanttGrid timelineDates={timelineDates} />
                {/* Project Row */}
                <div className="h-[44px] relative flex items-center">
                    <div 
                        className="absolute h-[36px] rounded-lg border flex items-center px-4 shadow-sm transition-all"
                        style={projectBarStyle}
                    >
                        <span className="text-sm font-semibold truncate" style={projectTitleStyle}>
                            {projectData.project.name}
                        </span>
                    </div>
                </div>

                {/* Task Rows */}
                {projectData.tasks.length > 0 ? (
                  projectData.tasks.map((task: any) => (
                      <GanttTaskRow 
                          key={task.taskId}
                          task={task}
                          isDragging={draggingTask?.taskId === task.taskId && !draggingTask?.isLabel}
                          daysOffset={draggingTask?.taskId === task.taskId ? daysOffset : 0}
                          draggingType={draggingTask?.taskId === task.taskId ? draggingTask?.type : null}
                          getPosition={getPosition}
                          handleMouseDown={handleMouseDown}
                          optimisticUpdate={optimisticUpdates.get(task.taskId)}
                      />
                  ))
                ) : projectData.labels.length === 0 ? (
                  <div className="h-40 flex items-center justify-center sticky left-0 right-0 w-full pointer-events-none">
                    <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="text-gray-500 text-sm font-medium italic">No tasks or label events available</span>
                    </div>
                  </div>
                ) : null}

                {/* Label Event Rows */}
                {projectData.labels.flatMap((label: any) => 
                    label.events.map((event: any) => (
                        <GanttLabelRow 
                            key={`${label.labelId}___${event.eventId}`}
                            label={label}
                            event={event}
                            draggingTask={draggingTask}
                            daysOffset={draggingTask?.taskId === `${label.labelId}___${event.eventId}` ? daysOffset : 0}
                            getPosition={getPosition}
                            handleMouseDown={handleMouseDown}
                            optimisticUpdate={optimisticUpdates.get(`${label.labelId}___${event.eventId}`)}
                        />
                    ))
                )}
            </div>
        ) : (
            <div className="sticky top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
                <span className="text-gray-400 text-sm bg-white/80 px-4 py-2 rounded-full shadow-sm">
                    Select an item to view Gantt chart
                </span>
            </div>
        )}
      </div>
    </div>
  );
};

export default GanttView;