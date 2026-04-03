/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo, useState, memo, useCallback, useLayoutEffect } from "react";
import { GanttViewProps } from "./types";
import { useGanttTimeline, COLUMN_WIDTH, normalizeToUtcTimestamp } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { IoClose } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttChartBody from "./components/GanttChartBody";
import GanttModals, { GanttModalsRef } from "./components/GanttModals";
import { GanttTooltipTarget } from "./types";
import { GanttScrollContext, GanttScrollContextValue, GanttScrollState } from "./context/GanttScrollContext";

/**
 * Optimized Format: Handles both raw timestamps (numbers) and legacy formats.
 * Standardizes on UTC for consistency across all timezones.
 */
const formatFullDate = (date: string | number | Date | null | undefined, fallback = "(No Date)") => {
  if (!date) return fallback;
  const ts = normalizeToUtcTimestamp(date);
  if (!ts) return fallback;
  
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" });
};

const ROW_HEIGHT = 44;
const OVERSCAN_ROWS = 20;
const ROW_THRESHOLD = 440;

const GanttView = memo(({
  visibleRows,
  activeProjectId,
  externalScrollRef,
  onUpdateTaskDuration,
  onDeleteLabelEvent,
  error,
}: GanttViewProps) => {
  // console.log("GanttView Rendering")
  const [scrollTop, setScrollTop]           = useState(0);
  const [viewportHeight, setViewportHeight] = useState(800);
  const stableFormatDate = useMemo(() => (d: any) => formatFullDate(d, "(No End Date)"), []);

  const prevTimelineStartRef  = useRef<number | null>(null);
  const lastUpdatedTaskIdRef  = useRef<string | null>(null);
  const scrollContainerRef    = useRef<HTMLDivElement>(null);
  const headerScrollRef       = useRef<HTMLDivElement>(null);
  const modalsRef             = useRef<GanttModalsRef>(null);
  const scrollRafRef          = useRef<number | null>(null);
  const hasScrolledRef        = useRef(false);
  const lastReportedTopRef    = useRef(0);
  const lastAutoCenteredIdRef = useRef<string | null>(null);
  const visibleRowsRef        = useRef(visibleRows);

  useLayoutEffect(() => {
    visibleRowsRef.current = visibleRows;
  }, [visibleRows]);

  const activeScrollRef = externalScrollRef || scrollContainerRef;

  const scrollStateRef  = useRef<GanttScrollState>({ 
    scrollLeft: 0, 
    scrollTop: 0, 
    viewportWidth: 0, 
    viewportHeight: 0 
  });
  const scrollListeners = useRef<Set<(s: GanttScrollState) => void>>(new Set());

  const scrollCtxValue = useMemo<GanttScrollContextValue>(() => ({
    getState: () => scrollStateRef.current,
    subscribe: (fn) => {
      scrollListeners.current.add(fn);
      return () => scrollListeners.current.delete(fn);
    },
  }), []);

  const {
    timelineRange,
    timelineDates,
    getPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(visibleRows);

  const anchorTimestamp = useMemo(() => timelineRange.start.getTime(), [timelineRange.start]);

  // ── Synchronous Scroll Compensation ──────────────────────────────────────
  useLayoutEffect(() => {
    if (prevTimelineStartRef.current !== null && activeScrollRef.current) {
      const diffMs = prevTimelineStartRef.current - anchorTimestamp;
      const diffDays = Math.round(diffMs / 86400000);

      if (diffDays !== 0) {
        const addedPixels = diffDays * COLUMN_WIDTH;
        activeScrollRef.current.scrollLeft += addedPixels;

        const newScrollLeft = activeScrollRef.current.scrollLeft;
        scrollStateRef.current = {
          scrollLeft: newScrollLeft,
          scrollTop: activeScrollRef.current.scrollTop,
          viewportWidth: scrollStateRef.current.viewportWidth,
          viewportHeight: scrollStateRef.current.viewportHeight,
        };
        scrollListeners.current.forEach(fn => fn(scrollStateRef.current));

        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = activeScrollRef.current.scrollLeft;
        }
      }
    }
    prevTimelineStartRef.current = anchorTimestamp;
  }, [anchorTimestamp, activeScrollRef]);

  // ── Initial Auto-Focus ────────────────────────────────────────────────────
  const hasRows = visibleRows.length > 0;
  useLayoutEffect(() => {
    const container = activeScrollRef.current;
    if (!container || !hasRows) return;

    const currentContextId = activeProjectId || "global-tasks";
    if (lastAutoCenteredIdRef.current === currentContextId) return;

    const now = new Date();
    const todayTs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    let minTs = Infinity;
    let maxTs = -Infinity;
    for (const row of visibleRowsRef.current) {
      const anyRow = row as any;
      const start = anyRow.startDate;
      const end   = anyRow.endDate;
      
      if (typeof start === 'number') {
        if (start < minTs) minTs = start;
        if (start > maxTs) maxTs = start;
      }
      if (typeof end === 'number') {
        if (end > maxTs) maxTs = end;
      }
    }

    let targetTs: number;
    const bufferTs = 30 * 86400000;

    if (minTs !== Infinity && todayTs >= minTs - bufferTs && todayTs <= maxTs + bufferTs) {
      targetTs = todayTs;
    } else if (minTs !== Infinity) {
      targetTs = minTs;
    } else {
      targetTs = todayTs;
    }

    const targetPos = getPosition(targetTs);
    const finalScrollLeft = Math.max(0, targetPos - 132);
    container.scrollTo({ left: finalScrollLeft, behavior: "auto" }); 
    
    const actualScrollLeft = container.scrollLeft;
    scrollStateRef.current = {
      scrollLeft:     actualScrollLeft,
      scrollTop:      container.scrollTop,
      viewportWidth:  container.clientWidth,
      viewportHeight: container.clientHeight,
    };
    scrollListeners.current.forEach(fn => fn(scrollStateRef.current));
    
    if (headerScrollRef.current) {
      headerScrollRef.current.scrollLeft = actualScrollLeft;
    }
    
    lastAutoCenteredIdRef.current = currentContextId;
  }, [activeProjectId, hasRows, getPosition, activeScrollRef]); 

  const onInteractionSuccess = useCallback((taskId: string) => {
    lastUpdatedTaskIdRef.current = taskId;
  }, []);

  // Post-update centering
  useEffect(() => {
    if (lastUpdatedTaskIdRef.current && activeScrollRef.current) {
      const taskId = lastUpdatedTaskIdRef.current;
      const row = visibleRows.find(r => {
        if (r.type === "task" || r.type === "subtask" || r.type === "project") return r.id === taskId;
        return false;
      }) as any;
      
      const targetDate = row?.startDate;
      if (typeof targetDate === 'number' && !hasScrolledRef.current) {
        const xPos = getPosition(targetDate);
        const containerWidth = activeScrollRef.current.offsetWidth;
        activeScrollRef.current.scrollTo({ left: xPos - containerWidth / 3, behavior: "smooth" });
      }
      lastUpdatedTaskIdRef.current = null;
    }
  }, [visibleRows, getPosition, activeScrollRef]);

  const taskMap = useMemo(() => {
    const map = new Map<string, any>();
    for (const row of visibleRows) {
      if (row.type === "task" || row.type === "subtask" || row.type === "project") {
        const rowAny = row as any;
        map.set(row.id, {
          taskId:       row.id,
          name:         row.name,
          startTime:    rowAny.startDate,
          endTime:      rowAny.endDate,
          color:        rowAny.color || rowAny.statusColor || "#3b82f6",
          rootParentId: rowAny.rootParentId,
          // parentId = direct parent (for subtask rows); used as API route param
          parentId:     rowAny.parentId,
        });
      }
    }
    return map;
  }, [visibleRows]);


  const ganttDataStub = useMemo(() => {
    if (!activeProjectId) return null;
    return { project: { id: activeProjectId, name: "" }, tasks: [], labels: [] };
  }, [activeProjectId]);

  const { handleMouseDown } = useGanttInteractions(
    ganttDataStub as any,
    onUpdateTaskDuration as any,
    expandTimelineIfNeeded,
    activeScrollRef,
    timelineRange,
    taskMap,
    onInteractionSuccess
  );

  useEffect(() => {
    const container = activeScrollRef.current;
    if (!container) return;

    let scrollUpdateTimeout: ReturnType<typeof setTimeout> | null = null;
    const handleScroll = () => {
      const currentScrollLeft = container.scrollLeft;
      const currentScrollTop  = container.scrollTop;

      if (Math.abs(currentScrollLeft - scrollStateRef.current.scrollLeft) > 10) {
        hasScrolledRef.current = true;
      }

      scrollStateRef.current = { 
        scrollLeft:     currentScrollLeft, 
        scrollTop:      currentScrollTop,
        viewportWidth:  container.clientWidth, 
        viewportHeight: container.clientHeight 
      };
      scrollListeners.current.forEach(fn => fn(scrollStateRef.current));

      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = requestAnimationFrame(() => {
        if (headerScrollRef.current) headerScrollRef.current.scrollLeft = currentScrollLeft;
        scrollRafRef.current = null;
      });

      const topDiff = Math.abs(currentScrollTop - lastReportedTopRef.current);
      if (topDiff >= ROW_THRESHOLD) {
        lastReportedTopRef.current = currentScrollTop;
        setScrollTop(currentScrollTop);
        if (scrollUpdateTimeout) { clearTimeout(scrollUpdateTimeout); scrollUpdateTimeout = null; }
      } else {
        if (scrollUpdateTimeout) clearTimeout(scrollUpdateTimeout);
        scrollUpdateTimeout = setTimeout(() => {
          if (container.scrollTop !== lastReportedTopRef.current) {
            lastReportedTopRef.current = container.scrollTop;
            setScrollTop(container.scrollTop);
          }
          scrollUpdateTimeout = null;
        }, 150);
      }
    };

    const handleResize = () => {
      setViewportHeight(container.clientHeight);
      scrollStateRef.current = { 
        ...scrollStateRef.current,
        viewportWidth:  container.clientWidth,
        viewportHeight: container.clientHeight 
      };
      scrollListeners.current.forEach(fn => fn(scrollStateRef.current));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    scrollStateRef.current = { 
      scrollLeft:     container.scrollLeft ?? 0, 
      scrollTop:      container.scrollTop ?? 0,
      viewportWidth:  container.clientWidth,
      viewportHeight: container.clientHeight
    };
    scrollListeners.current.forEach(fn => fn(scrollStateRef.current));
    setViewportHeight(container.clientHeight);

    return () => {
      container.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      if (scrollUpdateTimeout) clearTimeout(scrollUpdateTimeout);
    };
  }, [activeScrollRef]);

  const visibleRange = useMemo(() => {
    const startRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN_ROWS);
    const endRow   = Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN_ROWS;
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
    <GanttScrollContext.Provider value={scrollCtxValue}>
      <div className="h-full w-full flex flex-col bg-white overflow-hidden select-none">
        <GanttHeader
          timelineDates={timelineDates}
          headerScrollRef={headerScrollRef}
        />

        <div
          ref={activeScrollRef}
          className="flex-1 relative overflow-auto scrollbar-thin"
        >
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
            startTimestamp={anchorTimestamp}
          />
        </div>

        <GanttModals
          ref={modalsRef}
          onDeleteLabelEvent={onDeleteLabelEvent}
          formatFullDate={stableFormatDate}
        />
      </div>
    </GanttScrollContext.Provider>
  );
});

GanttView.displayName = "GanttView";

export default GanttView;