/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useMemo, useState, memo, useCallback, useLayoutEffect } from "react";
import { GanttViewProps } from "./types";
import { useGanttTimeline, COLUMN_WIDTH, normalizeDate } from "./hooks/useGanttTimeline";
import { useGanttInteractions } from "./hooks/useGanttInteractions";
import { IoClose } from "react-icons/io5";
import GanttHeader from "./components/GanttHeader";
import GanttChartBody from "./components/GanttChartBody";
import GanttModals, { GanttModalsRef } from "./components/GanttModals";
import { GanttTooltipTarget } from "./types";
import { GanttScrollContext, GanttScrollContextValue, GanttScrollState } from "./context/GanttScrollContext";

const formatFullDate = (date: string | number | Date | null | undefined) => {
  if (!date) return "Invalid Date";
  let d: Date;
  if (typeof date === "string") {
    const datePart = date.includes("T") ? date.split("T")[0] : date;
    const parts = datePart.split("-").map(Number);
    if (parts.length === 3 && !parts.some(isNaN)) {
      d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0));
    } else {
      d = new Date(date);
    }
  } else {
    d = new Date(date);
  }
  if (isNaN(d.getTime())) return "Invalid Date";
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
  // ── Scroll state: only vertical (scrollTop) triggers re-renders ────────────
  // Horizontal scroll is handled via GanttScrollContext + ref → zero re-renders.
  const [scrollTop, setScrollTop]           = useState(0);
  const [viewportHeight, setViewportHeight] = useState(800);

  const prevTimelineStartRef  = useRef<Date | null>(null);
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

  // ─── FIX 3: Stable scroll context — created ONCE, never recreated ──────────
  // scrollStateRef holds current values; scrollListeners holds all subscribers.
  // Neither causes React re-renders when updated.
  const scrollStateRef  = useRef<GanttScrollState>({ scrollLeft: 0, viewportWidth: 0 });
  const scrollListeners = useRef<Set<(s: GanttScrollState) => void>>(new Set());

  const scrollCtxValue = useMemo<GanttScrollContextValue>(() => ({
    getState: () => scrollStateRef.current,
    subscribe: (fn) => {
      scrollListeners.current.add(fn);
      return () => scrollListeners.current.delete(fn);
    },
  }), []); // created exactly ONCE — never changes

  const {
    timelineRange,
    timelineDates,
    getPosition,
    expandTimelineIfNeeded,
  } = useGanttTimeline(visibleRows);

  // ── Synchronous Scroll Compensation ──────────────────────────────────────
  useLayoutEffect(() => {
    if (prevTimelineStartRef.current && activeScrollRef.current) {
      const diffMs = prevTimelineStartRef.current.getTime() - timelineRange.start.getTime();
      const diffDays = Math.round(diffMs / 86400000);

      if (diffDays !== 0) {
        const addedPixels = diffDays * COLUMN_WIDTH;

        // 1. Physical scroll
        activeScrollRef.current.scrollLeft += addedPixels;

        // 2. Update scroll ref + notify context subscribers (no setState → no re-render)
        const newScrollLeft = activeScrollRef.current.scrollLeft;
        scrollStateRef.current = {
          scrollLeft: newScrollLeft,
          viewportWidth: scrollStateRef.current.viewportWidth,
        };
        scrollListeners.current.forEach(fn => fn(scrollStateRef.current));

        // 3. Sync header
        if (headerScrollRef.current) {
          headerScrollRef.current.scrollLeft = activeScrollRef.current.scrollLeft;
        }
      }
    }
    prevTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start, activeScrollRef]);

  // ── Initial Auto-Focus ────────────────────────────────────────────────────
  // When a project first loads or switches, we scroll to Today or the first Task.
  // We explicitly AVOID scrolling when subtasks are expanded/collapsed to prevent "jumping".
  const hasRows = visibleRows.length > 0;
  useLayoutEffect(() => {
    const container = activeScrollRef.current;
    if (!container || !hasRows) return;

    // Only run if the project/context has changed (initial mount or tab switch)
    const currentContextId = activeProjectId || "global-tasks";
    if (lastAutoCenteredIdRef.current === currentContextId) return;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const todayTs = today.getTime();

    // 1. Calculate boundaries of all tasks
    let minTs = Infinity;
    let maxTs = -Infinity;
    for (const row of visibleRowsRef.current) {
      const anyRow = row as any;
      const start = normalizeDate(anyRow.startDate || anyRow.startTime);
      const end   = normalizeDate(anyRow.endDate   || anyRow.endTime);
      
      if (start) {
        const sTime = start.getTime();
        if (sTime < minTs) minTs = sTime;
        if (sTime > maxTs) maxTs = sTime;
      }
      if (end) {
        const eTime = end.getTime();
        if (eTime > maxTs) maxTs = eTime;
      }
    }

    // 2. Intelligent Target: Today vs First Task
    let targetTs: number;
    const bufferTs = 30 * 86400000; // 30 days relevance buffer

    if (minTs !== Infinity && todayTs >= minTs - bufferTs && todayTs <= maxTs + bufferTs) {
      // Today is relevant (already started, starting soon, or just ended)
      targetTs = todayTs;
    } else if (minTs !== Infinity) {
      // Data is far in the future or far in the past; focus on the data itself
      targetTs = minTs;
    } else {
      // Fallback
      targetTs = todayTs;
    }

    const targetPos = getPosition(targetTs);
    const finalScrollLeft = Math.max(0, targetPos - 132);
    container.scrollTo({ left: finalScrollLeft, behavior: "auto" }); 
    
    // Sync header/context
    const actualScrollLeft = container.scrollLeft;
    scrollStateRef.current = {
      scrollLeft: actualScrollLeft,
      viewportWidth: container.clientWidth,
    };
    scrollListeners.current.forEach(fn => fn(scrollStateRef.current));
    
    if (headerScrollRef.current) {
      headerScrollRef.current.scrollLeft = actualScrollLeft;
    }
    
    lastAutoCenteredIdRef.current = currentContextId;
  }, [activeProjectId, hasRows, getPosition, activeScrollRef]); 
  // NOTE: We excluded visibleRows from deps to avoid horizontal jumps during expansions.

  const onInteractionSuccess = useCallback((taskId: string) => {
    lastUpdatedTaskIdRef.current = taskId;
  }, []);

  // Post-update centering
  useEffect(() => {
    if (lastUpdatedTaskIdRef.current && activeScrollRef.current) {
      const taskId = lastUpdatedTaskIdRef.current;
      const row = visibleRows.find(r => {
        if (r.type === "task" || r.type === "subtask") return r.id === taskId;
        if (r.type === "project") return r.id === taskId;
        return false;
      });
      const targetDate = row ? (row as { startDate?: string | Date | null }).startDate ?? null : null;
      if (targetDate && !hasScrolledRef.current) {
        const xPos = getPosition(targetDate as string | Date);
        const containerWidth = activeScrollRef.current.offsetWidth;
        activeScrollRef.current.scrollTo({ left: xPos - containerWidth / 3, behavior: "smooth" });
      }
      lastUpdatedTaskIdRef.current = null;
    }
  }, [visibleRows, getPosition, activeScrollRef]);

  // Build taskMap for drag interactions (O(1) lookups)
  const taskMap = useMemo(() => {
    const map = new Map<string, any>();
    for (const row of visibleRows) {
      if (row.type === "task" || row.type === "subtask") {
        const taskStatusColor = "statusColor" in row ? row.statusColor : undefined;
        map.set(row.id, {
          taskId: row.id, name: row.name,
          startTime: row.startDate, endTime: row.endDate,
          color: row.color || taskStatusColor || "#3b82f6",
          rootParentId: row.rootParentId,
        });
      } else if (row.type === "project") {
        map.set(row.id, {
          taskId: row.id, name: row.name,
          startTime: row.startDate, endTime: row.endDate,
          color: row.statusColor || row.color || "#3b82f6",
          rootParentId: row.rootParentId,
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

      // ─── FIX 3b: Horizontal → ref + listeners, NOT React state ──────────
      // This means GanttView, GanttChartBody, and GanttTaskRow do NOT re-render.
      scrollStateRef.current = { scrollLeft: currentScrollLeft, viewportWidth: container.clientWidth };
      scrollListeners.current.forEach(fn => fn(scrollStateRef.current));

      // Sync header scroll position via RAF (physical DOM, always fast)
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = requestAnimationFrame(() => {
        if (headerScrollRef.current) headerScrollRef.current.scrollLeft = currentScrollLeft;
        scrollRafRef.current = null;
      });

      // ─── Vertical → React state (needed for row virtualization) ──────────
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
      // Notify subscribers about new viewportWidth (e.g. GanttHeader, GanttGrid)
      scrollStateRef.current = { scrollLeft: scrollStateRef.current.scrollLeft, viewportWidth: container.clientWidth };
      scrollListeners.current.forEach(fn => fn(scrollStateRef.current));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    // Initial state
    scrollStateRef.current = { scrollLeft: container.scrollLeft ?? 0, viewportWidth: container.clientWidth };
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
        {/* GanttHeader subscribes to context — re-renders independently */}
        <GanttHeader
          timelineDates={timelineDates}
          headerScrollRef={headerScrollRef}
        />

        <div
          ref={activeScrollRef}
          className="flex-1 relative overflow-auto scrollbar-thin"
        >
          {/* GanttChartBody NO LONGER receives scrollLeft/viewportWidth */}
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
            startTimestamp={timelineRange.start.getTime()}
          />
        </div>

        <GanttModals
          ref={modalsRef}
          ganttData={ganttDataStub || undefined}
          onDeleteLabelEvent={onDeleteLabelEvent}
          formatFullDate={formatFullDate}
        />
      </div>
    </GanttScrollContext.Provider>
  );
});

GanttView.displayName = "GanttView";

export default GanttView;