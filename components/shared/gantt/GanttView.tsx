/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo, useState, memo, useCallback, useLayoutEffect } from "react";
import { GanttViewProps } from "./types";
import { useGanttTimeline, COLUMN_WIDTH } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { IoClose } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttChartBody from "./components/GanttChartBody";
import GanttModals, { GanttModalsRef } from "./components/GanttModals";
import { GanttTooltipTarget } from "./types";

const formatFullDate = (date: string | number | Date | null | undefined) => {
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
  error,
}: GanttViewProps) => {
  // console.log("GanttView Rendering")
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
  const hasScrolledRef = useRef(false);

  const activeScrollRef = externalScrollRef || scrollContainerRef;

  const {
    timelineRange,
    timelineDates,
    getPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(visibleRows, viewMode);

  // ── Synchronous Scroll Compensation ──────────────────────────────────────
  // When the timeline expands to the left (new older data), we must adjust 
  // scrollLeft immediately to keep the user's view visually anchored.
  useLayoutEffect(() => {
    if (prevTimelineStartRef.current && activeScrollRef.current) {
      const diffMs = prevTimelineStartRef.current.getTime() - timelineRange.start.getTime();
      const diffDays = Math.round(diffMs / 86400000);
      
      if (diffDays !== 0) {
        const addedPixels = diffDays * COLUMN_WIDTH;
        
        // 1. Physical scroll update
        activeScrollRef.current.scrollLeft += addedPixels;
        
        // 2. Immediate state update for virtualization (avoids 1-frame "Blank Header")
        setScrollLeft(prev => prev + addedPixels);
        
        // 3. Sync header scroll
        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = activeScrollRef.current.scrollLeft;
        }

        // console.log(`[Scroll Compensation] Shifted by ${diffDays} days (${addedPixels}px)`);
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

      // Only center if we haven't manually scrolled much since the data loaded
      if (targetDate && !hasScrolledRef.current) {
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
    const map = new Map<string, any>(); // Keeping any for Map value due to union complexity, but usage is safe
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
        map.set(uniqueId, { 
          label: row.label, 
          event: row.event,
          startTime: row.event.activeFrom, // Added for type compatibility in interaction hook
          endTime: row.event.activeTo     // Added for type compatibility in interaction hook
        });
      }
    }
    return map;
  }, [visibleRows]);

  // Build a minimal ganttData stub so GanttModals and useGanttInteractions still work.
  const ganttDataStub = useMemo(() => {
    if (!activeProjectId) return null;
    return {
      project: { id: activeProjectId, name: '' },
      tasks: [],
      labels: [],
    };
  }, [activeProjectId]);

  const { handleMouseDown } = useGanttInteractions(
    ganttDataStub as any,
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

      // Mark that the user (or some process) has moved the scrollbar, so we don't force-center anymore
      if (Math.abs(currentScrollLeft - lastReportedLeft.current) > 10) {
        hasScrolledRef.current = true;
      }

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
      const targetScroll = Math.max(0, todayPos - 3 * COLUMN_WIDTH);
      
      // console.log(`[ScrollToToday] Centering timeline to Today (${targetScroll}px)`);
      activeScrollRef.current.scrollLeft = targetScroll;
      hasScrolledRef.current = false; // Reset on intentional programmatic scroll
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
        headerScrollRef={headerScrollRef}
        scrollLeft={scrollLeft}
        viewportWidth={viewportWidth}
      />

      <div
        ref={activeScrollRef}
        className="flex-1 relative overflow-auto scrollbar-thin"
      >
        {/* Global loader removed in favor of targeted row-level loading */}

        <GanttChartBody
          visibleRows={visibleRows}
          timelineDates={timelineDates}
          getPosition={getPosition}
          handleMouseDown={handleMouseDown}
          onHoverStart={handleHoverStart}
          onHoverEnd={handleHoverEnd}
          onMobileClick={handleMobileClick}
          rowHeight={ROW_HEIGHT}
          visibleRange={visibleRange}
          minHeight={viewportHeight}
          scrollLeft={scrollLeft}
          viewportWidth={viewportWidth}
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