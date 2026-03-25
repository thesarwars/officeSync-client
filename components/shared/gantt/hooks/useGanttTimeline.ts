import { useState, useMemo, useCallback } from "react";
import { TimelineRange, GanttVisibleRow, MS_PER_DAY } from "../types";

export const COLUMN_WIDTH = 44;
const MAX_TIMELINE_DAYS = 5000;
const MAX_SAFE_DAYS = 10000;

export const normalizeDate = (date: string | Date | number | null | undefined): Date | null => {
  if (!date) return null;

  let d: Date;
  if (typeof date === 'number') {
    d = new Date(date);
  } else if (typeof date === 'string') {
    const datePart = date.includes('T') ? date.split('T')[0] : date;
    d = new Date(datePart + 'T00:00:00');
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) return null;

  d.setHours(0, 0, 0, 0);
  return d;
};

/** Extract valid timestamps from a flat list of GanttVisibleRows */
const collectTimestamps = (rows: GanttVisibleRow[]): number[] => {
  const timestamps: number[] = [];

  const add = (d: string | Date | number | null | undefined) => {
    const n = normalizeDate(d);
    if (n) timestamps.push(n.getTime());
  };

  for (const row of rows) {
    if (row.type === 'project') {
      add(row.startDate);
      add(row.endDate);
    } else if (row.type === 'task') {
      add(row.startDate);
      add(row.endDate);
    } else if (row.type === 'subtask') {
      add(row.startDate);
      add(row.endDate);
    } else if (row.type === 'labelEvent') {
      add(row.event.activeFrom);
      add(row.event.activeTo);
    }
  }

  return timestamps;
};

export const useGanttTimeline = (visibleRows: GanttVisibleRow[], viewMode: "daily" | "monthly") => {
  const [timelineRange, setTimelineRange] = useState<TimelineRange>(() => {
    const now = new Date();
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
    };
  });

  const validTimestamps = useMemo(() => collectTimestamps(visibleRows), [visibleRows]);

  // ── Sync State in Render (Standard React Pattern to avoid cascading renders) ──
  // Use stable keys (min/max/count) to track when the data actually changes.
  // This prevents infinite loops that occur if `visibleRows` is unstable in the parent.
  const [lastSyncMeta, setLastSyncMeta] = useState<{ count: number; min: number; max: number; mode: string }>({
    count: -1,
    min: 0,
    max: 0,
    mode: "",
  });

  const currentMinMax = useMemo(() => {
    if (validTimestamps.length === 0) return { min: 0, max: 0 };
    let min = Infinity;
    let max = -Infinity;
    for (const t of validTimestamps) {
      if (t < min) min = t;
      if (t > max) max = t;
    }
    return { min, max };
  }, [validTimestamps]);

  const hasChanged = 
    viewMode !== lastSyncMeta.mode || 
    validTimestamps.length !== lastSyncMeta.count ||
    currentMinMax.min !== lastSyncMeta.min ||
    currentMinMax.max !== lastSyncMeta.max;

  if (hasChanged) {
    // Note: React allows calling setState during render if it's conditioned like this.
    setLastSyncMeta({
      count: validTimestamps.length,
      min:   currentMinMax.min,
      max:   currentMinMax.max,
      mode:  viewMode,
    });

    const nowTs = new Date().setHours(0, 0, 0, 0);
    let start: Date;
    let end: Date;

    if (validTimestamps.length === 0) {
      start = new Date(nowTs - 5 * MS_PER_DAY);
      end = new Date(nowTs + 30 * MS_PER_DAY);
    } else {
      if (viewMode === "daily") {
        const anchorStart = Math.min(currentMinMax.min, nowTs);
        const anchorEnd = Math.max(currentMinMax.max, nowTs);
        start = new Date(anchorStart - 5 * MS_PER_DAY);
        end = new Date(anchorEnd + 20 * MS_PER_DAY);
      } else {
        const minDate = new Date(currentMinMax.min);
        const maxDate = new Date(currentMinMax.max);
        start = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
        end = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);
      }
    }

    if (start.getTime() !== timelineRange.start.getTime() || end.getTime() !== timelineRange.end.getTime()) {
      setTimelineRange({ start, end });
    }
  }

  const timelineDates = useMemo(() => {
    const dates = [];
    const current = new Date(timelineRange.start);
    if (isNaN(current.getTime())) return [];

    let count = 0;
    while (current <= timelineRange.end && count < MAX_TIMELINE_DAYS) {
      if (count >= MAX_SAFE_DAYS) break;
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
      count++;
    }
    return dates;
  }, [timelineRange.start, timelineRange.end]);

  const startTimestamp = useMemo(() => {
    return timelineRange.start.getTime();
  }, [timelineRange.start]);

  const getPosition = useCallback((date: string | Date | number) => {
    const d = normalizeDate(date);
    if (!d) return 0;
    const diffDays = Math.round((d.getTime() - startTimestamp) / MS_PER_DAY);
    return diffDays * COLUMN_WIDTH;
  }, [startTimestamp]);

  const expandTimelineIfNeeded = useCallback((dates: (Date | number | string)[]) => {
    setTimelineRange(prev => {
      let newStart = prev.start.getTime();
      let newEnd = prev.end.getTime();
      let changed = false;

      const EXPANSION_MS = 60 * MS_PER_DAY;
      const THRESHOLD_MS = 2 * MS_PER_DAY;

      for (const d of dates) {
        const normalized = normalizeDate(d);
        if (!normalized) continue;
        const time = normalized.getTime();

        if (time < prev.start.getTime() + THRESHOLD_MS) {
          newStart = Math.min(newStart, time - EXPANSION_MS);
          changed = true;
        }
        if (time > prev.end.getTime() - THRESHOLD_MS) {
          newEnd = Math.max(newEnd, time + EXPANSION_MS);
          changed = true;
        }
      }

      return changed ? { start: new Date(newStart), end: new Date(newEnd) } : prev;
    });
  }, []);

  return {
    timelineRange,
    timelineDates,
    getPosition,
    expandTimelineIfNeeded,
  };
};
