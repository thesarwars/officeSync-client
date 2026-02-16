/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo } from "react";
import { GanttViewProps } from "./types";
import { useGanttTimeline } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { GanttLabel, GanttLabelEvent } from "./types";
import { getLibraryIcon } from "../Icons/libraryIcons";
import { IoClose, IoTrashOutline, IoCalendarOutline } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttGrid from "./components/GanttGrid";
import GanttTaskRow from "./components/GanttTaskRow";
import GanttLabelRow from "./components/GanttLabelRow";

const formatFullDate = (date: string | Date | null | undefined) => {
  if (!date) return "Invalid Date";
  let d: Date;
  if (typeof date === 'string') {
    // If it's a date-only string (no 'T'), force it to local midnight
    if (!date.includes('T')) {
      d = new Date(date + 'T00:00:00');
    } else {
      d = new Date(date);
    }
  } else {
    d = new Date(date);
  }
  if (isNaN(d.getTime())) return "Invalid Date";
  return d.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' });
};

const GanttView: React.FC<GanttViewProps> = ({
  ganttData,
  viewMode = "daily",
  scrollToToday = false,
  externalScrollRef,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  onDeleteLabelEvent,
  isLoading,
  error,
}) => {

// const parentRenderCount = useRef(0);
//   parentRenderCount.current++;
//   console.log(`%c >>> GanttView (Parent) Render Count: ${parentRenderCount.current}`, "color: blue; font-size: 14px;");

  const [selectedEventForDetail, setSelectedEventForDetail] = React.useState<{ label: GanttLabel; event: GanttLabelEvent } | null>(null);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = React.useState<any | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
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
  } = useGanttTimeline(ganttData, viewMode);

  const {
    draggingTask,
    daysOffset,
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  } = useGanttInteractions(
    ganttData,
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
    if (!ganttData) return {};
    const start = ganttData.project.startDate || new Date();
    const end = ganttData.project.endDate || new Date();
    const color = ganttData.project.status?.color || '#3B82F6';
    return {
      left: `${getPosition(start)}px`,
      width: `${Math.max(100, (getPosition(end) - getPosition(start)) + 44)}px`,
      backgroundColor: `${color}15`,
      borderColor: color,
      zIndex: 5,
    };
  }, [ganttData, getPosition]);

  const projectTitleStyle = useMemo(() => {
    if (!ganttData) return {};
    return { color: ganttData.project.status?.color || '#3B82F6' };
  }, [ganttData]);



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
              <span className="text-sm text-gray-600 font-semibold">Updating Gantt data...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {!!error && !ganttData && (
          <div className="sticky top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none z-40">
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg border border-red-100 shadow-sm text-sm pointer-events-auto">
              Error loading Gantt data. Please try again.
            </div>
          </div>
        )}

        {ganttData ? (
            <div className="relative pt-0 pb-20" style={{ width: `${timelineDates?.length * 44}px` }}>
                <GanttGrid timelineDates={timelineDates} />
                {/* Project Row */}
                <div className="h-[44px] relative flex items-center">
                    <div 
                        className="absolute h-[36px] rounded-lg border flex items-center px-4 shadow-sm transition-all"
                        style={projectBarStyle}
                    >
                        <span className="text-sm font-semibold truncate" style={projectTitleStyle}>
                            {ganttData?.project?.name}
                        </span>
                    </div>
                </div>

                {/* Task Rows */}
                {ganttData?.tasks?.length > 0 ? (
                  ganttData?.tasks?.map((task: any) => (
                      <GanttTaskRow 
                          key={task?.taskId}
                          task={task}
                          isDragging={draggingTask?.taskId === task?.taskId && !draggingTask?.isLabel}
                          isUpdating={processingIds.has(task?.taskId)}
                          daysOffset={draggingTask?.taskId === task?.taskId ? daysOffset : 0}
                          draggingType={draggingTask?.taskId === task?.taskId ? draggingTask?.type : null}
                          getPosition={getPosition}
                          handleMouseDown={handleMouseDown}
                          onDoubleClick={(t) => setSelectedTaskForDetail(t)}
                          optimisticUpdate={optimisticUpdates.get(task?.taskId)}
                      />
                  ))
                ) : ganttData?.labels?.length === 0 ? (
                  <div className="h-40 flex items-center justify-center sticky left-0 right-0 w-full pointer-events-none">
                    <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="text-gray-500 text-sm font-medium italic">No tasks or label events available</span>
                    </div>
                  </div>
                ) : null}

                {/* Label Event Rows */}
                {ganttData?.labels?.flatMap((label: any) => 
                    label?.events?.map((event: any) => {
                        const uniqueId = `${label?.labelId}___${event?.eventId}`;
                        return (
                            <GanttLabelRow 
                                key={uniqueId}
                                label={label}
                                event={event}
                                draggingTask={draggingTask}
                                isUpdating={processingIds.has(uniqueId)}
                                daysOffset={draggingTask?.taskId === uniqueId ? daysOffset : 0}
                                getPosition={getPosition}
                                handleMouseDown={handleMouseDown}
                                onDetailOpen={(l, e) => setSelectedEventForDetail({ label: l, event: e })}
                                optimisticUpdate={optimisticUpdates.get(uniqueId)}
                            />
                        );
                    })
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
 
      {/* Label Event Detail Modal */}
      {selectedEventForDetail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Event Details</h3>
              <button 
                onClick={() => setSelectedEventForDetail(null)}
                className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
              >
                <IoClose className="w-5 h-5" />
              </button>
            </div>
 
            {/* Content */}
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: selectedEventForDetail?.label?.color }}
                >
                  {(() => {
                    const Icon = selectedEventForDetail?.label?.icon ? getLibraryIcon(selectedEventForDetail?.label?.icon) : null;
                    return Icon ? React.createElement(Icon, { className: "w-7 h-7", color: "white" }) : <div className="w-3 h-3 rounded-full bg-white" />;
                  })()}
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Label</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {selectedEventForDetail?.label?.name}
                  </p>
                </div>
              </div>
 
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <IoCalendarOutline className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active From</p>
                    <p className="text-sm font-semibold text-gray-700">
                   {formatFullDate(selectedEventForDetail?.event?.activeFrom)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <IoCalendarOutline className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active To</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedEventForDetail?.event?.activeTo)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex gap-3">
              <button
                disabled={isDeleting}
                onClick={() => setSelectedEventForDetail(null)}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={async () => {
                  if (!ganttData) return;
                  setIsDeleting(true);
                  try {
                    await onDeleteLabelEvent?.({
                      id: ganttData?.project?.id,
                      labelId: selectedEventForDetail?.label?.labelId,
                      eventId: selectedEventForDetail?.event?.eventId
                    });
                    setSelectedEventForDetail(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-md shadow-red-200 disabled:opacity-70"
              >
                {isDeleting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <IoTrashOutline className="w-4 h-4" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal (Read-Only) */}
      {selectedTaskForDetail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Task Details</h3>
              <button 
                onClick={() => setSelectedTaskForDetail(null)}
                className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
              >
                <IoClose className="w-5 h-5" />
              </button>
            </div>
 
            {/* Content */}
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: selectedTaskForDetail?.color }}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Task</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {selectedTaskForDetail?.name}
                  </p>
                </div>
              </div>
 
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Start Date</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedTaskForDetail?.startTime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">End Date</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedTaskForDetail?.endTime)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex">
              <button
                onClick={() => setSelectedTaskForDetail(null)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GanttView;