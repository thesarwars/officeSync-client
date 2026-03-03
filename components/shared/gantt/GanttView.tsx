/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo, useState, memo, useCallback } from "react";
import { GanttViewProps, GanttTask, GanttLabel, GanttLabelEvent } from "./types";
import { useGanttTimeline, COLUMN_WIDTH } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { IoClose } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttChartBody from "./components/GanttChartBody";
import GanttModals, { GanttModalsRef } from "./components/GanttModals";

const formatFullDate = (date: string | Date | null | undefined) => {
  if (!date) return "Invalid Date";
  let d: Date;
  if (typeof date === 'string') {
    if (!date.includes('T')) {
      d = new Date(date + 'T00:00:00');
    } else {
      d = new Date(date);
    }
  } else {
    d = new Date(date);
  }
  if (isNaN(d.getTime())) return "Invalid Date";
  return d.toLocaleString(undefined, { dateStyle: 'long', timeZone: 'UTC' });
};

const ROW_HEIGHT = 44;
const OVERSCAN_ROWS = 20; // Increased from 5 to 20 for larger re-render-free buffer
const ROW_THRESHOLD = 440; // Only re-render every 10 rows (44 * 10)
const COL_THRESHOLD = 440; // Only re-render every 10 columns (44 * 10)

const GanttView = memo(({
  ganttData,
  viewMode = "daily",
  scrollToToday = false,
  externalScrollRef,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  onDeleteLabelEvent,
  isLoading,
  error,
}: GanttViewProps) => {
  //console.log("🎨 [Render] GanttView");
  
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const prevTimelineStartRef = useRef<Date | null>(null);
  const lastUpdatedTaskIdRef = useRef<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(800);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const modalsRef = useRef<GanttModalsRef>(null);
  const scrollRafRef = useRef<number | null>(null);
  const lastScrollToToday = useRef(false);
  
  const activeScrollRef = externalScrollRef || scrollContainerRef;

  const {
    timelineRange,
    timelineDates,
    timelineMonths,
    getPosition,
    getDateFromPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(ganttData, viewMode);

  // --- SYNCHRONOUS SCROLL COMPENSATION ---
  // We use useLayoutEffect to adjust the scroll position BEFORE the browser paints.
  // This eliminates the visual "jump" when the timeline expands left.
  React.useLayoutEffect(() => {
    if (prevTimelineStartRef.current && activeScrollRef.current) {
        const diffMs = prevTimelineStartRef.current.getTime() - timelineRange.start.getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0) {
            const addedPixels = diffDays * COLUMN_WIDTH;
            activeScrollRef.current.scrollLeft += addedPixels;
        }
    }
    prevTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start, activeScrollRef]);

  const onInteractionSuccess = useCallback((taskId: string) => {
    lastUpdatedTaskIdRef.current = taskId;
  }, []);

  // --- POST-UPDATE RECOVERY (Centering) ---
  useEffect(() => {
    if (lastUpdatedTaskIdRef.current && ganttData && activeScrollRef.current) {
        const taskId = lastUpdatedTaskIdRef.current;
        const task = ganttData.tasks.find(t => t.taskId === taskId);
        const labelEvent = ganttData.labels
            .flatMap(l => l.events.map(e => ({ id: `${l.labelId}___${e.eventId}`, event: e })))
            .find(item => item.id === taskId);

        const targetDate = task?.startTime || labelEvent?.event.activeFrom;
        
        if (targetDate) {
            const xPos = getPosition(targetDate);
            const containerWidth = activeScrollRef.current.offsetWidth;
            // Center the task in the viewport
            activeScrollRef.current.scrollTo({
                left: xPos - containerWidth / 3,
                behavior: 'smooth'
            });
        }
        lastUpdatedTaskIdRef.current = null;
    }
  }, [ganttData, getPosition, activeScrollRef]);

  // Step 6: Data Normalization (O(1) lookups and pre-flattening)
  const { flattenedRows, taskMap } = useMemo(() => {
    if (!ganttData) return { flattenedRows: [] as any[], taskMap: new Map<string, any>() };
    
    const map = new Map<string, any>();
    const projectRow = { type: 'project' as const, data: ganttData.project };
    
    const taskRows = (ganttData.tasks || []).map(t => {
      map.set(t.taskId, t);
      return { type: 'task' as const, data: t };
    });
    
    const labelRows = (ganttData.labels || []).flatMap(label => 
      (label.events || []).map(event => {
        const uniqueId = `${label.labelId}___${event.eventId}`;
        const eventItem = { label, event };
        map.set(uniqueId, eventItem);
        return { type: 'labelEvent' as const, data: eventItem };
      })
    );
    
    return {
      flattenedRows: [projectRow, ...taskRows, ...labelRows],
      taskMap: map
    };
  }, [ganttData]);

  const {
    draggingTask,
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  } = useGanttInteractions(
    ganttData,
    onUpdateTaskDuration as any,
    onUpdateLabelEvent as any,
    expandTimelineIfNeeded,
    getDateFromPosition,
    activeScrollRef,
    timelineRange,
    taskMap,
    onInteractionSuccess
  );

  useEffect(() => {
    const container = activeScrollRef.current;
    if (!container) return;

    let scrollUpdateTimeout: NodeJS.Timeout | null = null;
    
    // Use refs for "Last State Passed to Parent" to avoid re-renders just for tracking
    const lastReportedTop = { current: 0 };
    const lastReportedLeft = { current: 0 };

    const handleScroll = () => {
      const currentScrollLeft = container.scrollLeft;
      const currentScrollTop = container.scrollTop;
      
      // 1. SILENT SYNC: Header scrolling is handled directly on DOM for 120fps smoothness
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      
      scrollRafRef.current = requestAnimationFrame(() => {
        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = currentScrollLeft;
        }
        scrollRafRef.current = null;
      });

      // 2. THRESHOLDED VIRTUALIZATION: Only trigger React render if we crossed a row/column
      const topDiff = Math.abs(currentScrollTop - lastReportedTop.current);
      const leftDiff = Math.abs(currentScrollLeft - lastReportedLeft.current);

      if (topDiff >= ROW_THRESHOLD || leftDiff >= COL_THRESHOLD) {
        lastReportedTop.current = currentScrollTop;
        lastReportedLeft.current = currentScrollLeft;
        
        // Use functional updates to ensure we're using latest state without adding to deps
        setScrollTop(currentScrollTop);
        setScrollLeft(currentScrollLeft);
        
        if (scrollUpdateTimeout) {
          clearTimeout(scrollUpdateTimeout);
          scrollUpdateTimeout = null;
        }
      } else {
        // 3. FINAL SYNC: Ensure we catch the "stop" position after scrolling ends
        if (scrollUpdateTimeout) {
          clearTimeout(scrollUpdateTimeout);
        }
        
        scrollUpdateTimeout = setTimeout(() => {
          if (container.scrollTop !== lastReportedTop.current || container.scrollLeft !== lastReportedLeft.current) {
            lastReportedTop.current = container.scrollTop;
            lastReportedLeft.current = container.scrollLeft;
            setScrollTop(container.scrollTop);
            setScrollLeft(container.scrollLeft);
          }
          scrollUpdateTimeout = null;
        }, 150); // Debounce final sync
      }
    };

    const handleResize = () => {
      setViewportWidth(container.clientWidth);
      setViewportHeight(container.clientHeight);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    
    // Initial size
    setViewportWidth(container.clientWidth);
    setViewportHeight(container.clientHeight);

    return () => {
      container.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      if (scrollUpdateTimeout) {
        clearTimeout(scrollUpdateTimeout);
      }
    };
  }, [activeScrollRef]);

  useEffect(() => {
    if (scrollToToday && !lastScrollToToday.current && activeScrollRef.current) {
      const todayPos = getPosition(new Date());
      activeScrollRef.current.scrollLeft = todayPos - 100;
    }
    lastScrollToToday.current = scrollToToday;
  }, [scrollToToday, getPosition, activeScrollRef]);

  const visibleRange = useMemo(() => {
    const startRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN_ROWS);
    const endRow = Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN_ROWS;
    return { start: startRow, end: endRow };
  }, [scrollTop, viewportHeight]);

  const projectBarStyle = useMemo(() => {
    const projectColor = ganttData?.project?.status?.color || ganttData?.project?.color || '#3b82f6';
    return {
      left: `${getPosition(ganttData?.project?.startTime || ganttData?.project?.startDate || new Date())}px`,
      width: `${(Math.abs(new Date(ganttData?.project?.endTime || ganttData?.project?.endDate || new Date()).getTime() - new Date(ganttData?.project?.startTime || ganttData?.project?.startDate || new Date()).getTime()) / (1000 * 60 * 60 * 24) + 1) * 44}px`,
      backgroundColor: `${projectColor}10`,
      borderColor: `${projectColor}30`
    };
  }, [ganttData, getPosition]);

  const projectTitleStyle = useMemo(() => ({ 
    color: ganttData?.project?.status?.color || ganttData?.project?.color || '#3b82f6'
  }), [ganttData?.project?.status?.color, ganttData?.project?.color]);

  const handleSetSelectedTaskForDetail = useCallback((task: GanttTask) => {
    modalsRef.current?.openTaskDetail(task);
  }, []);

  const handleSetSelectedEventForDetail = useCallback((detail: { label: GanttLabel; event: GanttLabelEvent }) => {
    modalsRef.current?.openEventDetail(detail.label, detail.event);
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-red-50 rounded-xl border border-red-100 p-8 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <IoClose className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="text-lg font-bold text-red-900 mb-2">Failed to load Gantt chart</h3>
        <p className="text-red-600 max-w-md">{String(error)}</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col bg-white overflow-hidden select-none">
      <GanttHeader 
        timelineDates={timelineDates}
        timelineMonths={timelineMonths}
        headerScrollRef={headerScrollRef}
        scrollLeft={scrollLeft}
        viewportWidth={viewportWidth}
      />

      <div 
        ref={activeScrollRef}
        className="flex-1 relative overflow-auto scrollbar-thin"
      >
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-50 flex items-center justify-center transition-all duration-300">
            <div className="flex flex-col items-center gap-3 bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
              <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
              <span className="text-sm font-bold text-gray-600 animate-pulse">Loading Timeline...</span>
            </div>
          </div>
        )}

        {ganttData ? (
          <GanttChartBody 
            flattenedRows={flattenedRows}
            timelineDates={timelineDates}
            getPosition={getPosition}
            handleMouseDown={handleMouseDown as any}
            draggingTask={draggingTask}
            processingIds={processingIds}
            optimisticUpdates={optimisticUpdates}
            setSelectedTaskForDetail={handleSetSelectedTaskForDetail}
            setSelectedEventForDetail={handleSetSelectedEventForDetail}
            projectBarStyle={projectBarStyle}
            projectTitleStyle={projectTitleStyle}
            rowHeight={ROW_HEIGHT}
            visibleRange={visibleRange}
            minHeight={viewportHeight}
          />
        ) : (
            <div className="sticky top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
                <span className="text-gray-400 text-sm bg-white/80 px-4 py-2 rounded-full shadow-sm">
                    Select an item to view Gantt chart
                </span>
            </div>
        )}
      </div>
 
      <GanttModals 
        ref={modalsRef}
        ganttData={ganttData || undefined}
        onDeleteLabelEvent={onDeleteLabelEvent}
        formatFullDate={formatFullDate}
      />
    </div>
  );
});

GanttView.displayName = "GanttView";

export default GanttView;