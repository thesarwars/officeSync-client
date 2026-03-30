/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo, useState, memo, useCallback } from "react";
import { GanttViewProps } from "./types";
import { useGanttTimeline, COLUMN_WIDTH } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { IoClose } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttChartBody from "./components/GanttChartBody";
import GanttModals, { GanttModalsRef } from "./components/GanttModals";
import { GanttTooltipTarget } from "./types";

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
const OVERSCAN_ROWS = 20;
const ROW_THRESHOLD = 440;
const COL_THRESHOLD = 440;

const GanttView = memo(({
  visibleRows,
  activeProjectId,
  viewMode = "daily",
  scrollToToday = false,
  externalScrollRef,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  onDeleteLabelEvent,
  isLoading,
  error,
}: GanttViewProps) => {
  // console.log("Ganview rendering")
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
    expandTimelineIfNeeded,
  } = useGanttTimeline(visibleRows, viewMode);

  // Synchronous scroll compensation when timeline expands left
  React.useLayoutEffect(() => {
    if (prevTimelineStartRef.current && activeScrollRef.current) {
      const diffMs = prevTimelineStartRef.current.getTime() - timelineRange.start.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        activeScrollRef.current.scrollLeft += diffDays * COLUMN_WIDTH;
      }
    }
    prevTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start, activeScrollRef]);

  const onInteractionSuccess = useCallback((taskId: string) => {
    lastUpdatedTaskIdRef.current = taskId;
  }, []);

  // Post-update centering
  useEffect(() => {
    if (lastUpdatedTaskIdRef.current && activeScrollRef.current) {
      const taskId = lastUpdatedTaskIdRef.current;
      const row = visibleRows.find(r => {
        if (r.type === 'task' || r.type === 'subtask') return r.id === taskId;
        if (r.type === 'project') return r.id === taskId;
        return false;
      });

      const targetDate = row
        ? (row as { startDate?: string | Date | null }).startDate ?? null
        : null;

      if (targetDate) {
        const xPos = getPosition(targetDate as string | Date);
        const containerWidth = activeScrollRef.current.offsetWidth;
        activeScrollRef.current.scrollTo({
          left: xPos - containerWidth / 3,
          behavior: 'smooth'
        });
      }
      lastUpdatedTaskIdRef.current = null;
    }
  }, [visibleRows, getPosition, activeScrollRef]);

  // Build taskMap for drag interactions (O(1) lookups)
  const taskMap = useMemo(() => {
    const map = new Map<string, any>();
    for (const row of visibleRows) {
      if (row.type === 'task' || row.type === 'subtask') {
        const taskStatusColor = 'statusColor' in row ? row.statusColor : undefined;
        map.set(row.id, {
          taskId: row.id,
          name: row.name,
          startTime: row.startDate,
          endTime: row.endDate,
          color: row.color || taskStatusColor || '#3b82f6',
        });
      } else if (row.type === 'project') {
        map.set(row.id, {
          taskId: row.id,
          name: row.name,
          startTime: row.startDate,
          endTime: row.endDate,
          color: row.statusColor || row.color || '#3b82f6',
        });
      } else if (row.type === 'labelEvent') {
        const uniqueId = `${row.label.labelId}___${row.event.eventId}`;
        map.set(uniqueId, { label: row.label, event: row.event });
      }
    }
    return map;
  }, [visibleRows]);

  // Build a minimal ganttData stub so GanttModals and useGanttInteractions still work.
  // We only need the projectId for mutations; tasks/labels inside are unused by the hook.
  const ganttDataStub = useMemo(() => {
    if (!activeProjectId) return null;
    return {
      project: { id: activeProjectId, name: '' },
      tasks: [],
      labels: [],
    } as any;
  }, [activeProjectId]);

  const {
    draggingTask,
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  } = useGanttInteractions(
    ganttDataStub,
    onUpdateTaskDuration as any,
    onUpdateLabelEvent as any,
    expandTimelineIfNeeded,
    activeScrollRef,
    timelineRange,
    taskMap,
    onInteractionSuccess
  );

  useEffect(() => {
    const container = activeScrollRef.current;
    if (!container) return;

    let scrollUpdateTimeout: NodeJS.Timeout | null = null;
    const lastReportedTop = { current: 0 };
    const lastReportedLeft = { current: 0 };

    const handleScroll = () => {
      const currentScrollLeft = container.scrollLeft;
      const currentScrollTop = container.scrollTop;

      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      scrollRafRef.current = requestAnimationFrame(() => {
        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = currentScrollLeft;
        }
        scrollRafRef.current = null;
      });

      const topDiff = Math.abs(currentScrollTop - lastReportedTop.current);
      const leftDiff = Math.abs(currentScrollLeft - lastReportedLeft.current);

      if (topDiff >= ROW_THRESHOLD || leftDiff >= COL_THRESHOLD) {
        lastReportedTop.current = currentScrollTop;
        lastReportedLeft.current = currentScrollLeft;
        setScrollTop(currentScrollTop);
        setScrollLeft(currentScrollLeft);

        if (scrollUpdateTimeout) {
          clearTimeout(scrollUpdateTimeout);
          scrollUpdateTimeout = null;
        }
      } else {
        if (scrollUpdateTimeout) clearTimeout(scrollUpdateTimeout);
        scrollUpdateTimeout = setTimeout(() => {
          if (
            container.scrollTop !== lastReportedTop.current ||
            container.scrollLeft !== lastReportedLeft.current
          ) {
            lastReportedTop.current = container.scrollTop;
            lastReportedLeft.current = container.scrollLeft;
            setScrollTop(container.scrollTop);
            setScrollLeft(container.scrollLeft);
          }
          scrollUpdateTimeout = null;
        }, 150);
      }
    };

    const handleResize = () => {
      setViewportWidth(container.clientWidth);
      setViewportHeight(container.clientHeight);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    setViewportWidth(container.clientWidth);
    setViewportHeight(container.clientHeight);

    return () => {
      container.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      if (scrollUpdateTimeout) clearTimeout(scrollUpdateTimeout);
    };
  }, [activeScrollRef]);

  // ── scrollToToday prop: manual "jump to today" button ─────────────────────
  useEffect(() => {
    if (scrollToToday && !lastScrollToToday.current && activeScrollRef.current) {
      const todayPos = getPosition(new Date());
      activeScrollRef.current.scrollLeft = Math.max(0, todayPos - 3 * COLUMN_WIDTH);
    }
    lastScrollToToday.current = scrollToToday;
  }, [scrollToToday, getPosition, activeScrollRef]);

  const visibleRange = useMemo(() => {
    const startRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN_ROWS);
    const endRow = Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN_ROWS;
    return { start: startRow, end: endRow };
  }, [scrollTop, viewportHeight]);

  const handleHoverStart = useCallback((target: GanttTooltipTarget, rect: DOMRect) => {
    modalsRef.current?.showTooltip(target, rect);
  }, []);

  const handleHoverEnd = useCallback(() => {
    modalsRef.current?.hideTooltip();
  }, []);

  const handleMobileClick = useCallback((target: GanttTooltipTarget) => {
    modalsRef.current?.openModal(target);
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

        <GanttChartBody
          visibleRows={visibleRows}
          timelineDates={timelineDates}
          getPosition={getPosition}
          handleMouseDown={handleMouseDown as any}
          draggingTask={draggingTask}
          processingIds={processingIds}
          optimisticUpdates={optimisticUpdates}
          onHoverStart={handleHoverStart}
          onHoverEnd={handleHoverEnd}
          onMobileClick={handleMobileClick}
          rowHeight={ROW_HEIGHT}
          visibleRange={visibleRange}
          minHeight={viewportHeight}
        />
      </div>

      <GanttModals
        ref={modalsRef}
        ganttData={ganttDataStub || undefined}
        onDeleteLabelEvent={onDeleteLabelEvent}
        formatFullDate={formatFullDate}
      />
    </div>
  );
});

GanttView.displayName = "GanttView";

export default GanttView;