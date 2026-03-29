import { useState, useMemo, useCallback } from "react";
import { TimelineRange, GanttVisibleRow, MS_PER_DAY } from "../types";

export const COLUMN_WIDTH = 44;
const MAX_SAFE_DAYS = 3650; // Safety cap to prevent UI crashes

export const normalizeDate = (date: string | Date | number | null | undefined): Date | null => {
  if (!date) return null;

  let d: Date;
  if (typeof date === 'string') {
    // Force Local Midnight by stripping time AND timezone (Z)
    const datePart = date.includes('T') ? date.split('T')[0] : date;
    const parts = datePart.split('-');
    if (parts.length === 3) {
      d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]), 0, 0, 0, 0);
    } else {
      d = new Date(datePart + 'T00:00:00');
    }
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
    if (row.type === 'project' || row.type === 'task' || row.type === 'subtask') {
      add(row.startDate);
      add(row.endDate);

      // Also collect timestamps from inline labels to ensure the timeline expands for them
      if (row.labels) {
        for (const label of row.labels) {
          add(label.activeFrom);
        }
      }
    }
  }

  return timestamps;
};

export const useGanttTimeline = (visibleRows: GanttVisibleRow[]) => {
  const [timelineRange, setTimelineRange] = useState<TimelineRange>(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return {
      start: new Date(now.getTime() - 5 * MS_PER_DAY),
      end: new Date(now.getTime() + 30 * MS_PER_DAY),
    };
  });

  const validTimestamps = useMemo(() => collectTimestamps(visibleRows), [visibleRows]);

  const [lastSyncMeta, setLastSyncMeta] = useState({
    count: -1,
    min: 0,
    max: 0,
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
    validTimestamps.length !== lastSyncMeta.count ||
    currentMinMax.min !== lastSyncMeta.min ||
    currentMinMax.max !== lastSyncMeta.max;

  if (hasChanged) {
    setLastSyncMeta({
      count: validTimestamps.length,
      min:   currentMinMax.min,
      max:   currentMinMax.max,
    });

    let start: Date;
    let end: Date;

    if (validTimestamps.length === 0) {
      const nowTs = new Date().setHours(0, 0, 0, 0);
      start = new Date(nowTs - 5 * MS_PER_DAY);
      end = new Date(nowTs + 30 * MS_PER_DAY);
    } else {
      start = new Date(currentMinMax.min - 5 * MS_PER_DAY);
      end = new Date(currentMinMax.max + 20 * MS_PER_DAY);
    }

    if (start.getTime() !== timelineRange.start.getTime() || end.getTime() !== timelineRange.end.getTime()) {
      setTimelineRange({ start, end });
    }
  }

  const timelineDates = useMemo(() => {
    const startTs = timelineRange.start.getTime();
    const endTs = timelineRange.end.getTime();
    if (isNaN(startTs) || isNaN(endTs)) return [];

    const diffDays = Math.round((endTs - startTs) / MS_PER_DAY);
    const count = Math.min(diffDays + 1, MAX_SAFE_DAYS);
    
    return Array.from({ length: count }, (_, i) => new Date(startTs + i * MS_PER_DAY));
  }, [timelineRange.start, timelineRange.end]);

  const startTimestamp = useMemo(() => timelineRange.start.getTime(), [timelineRange.start]);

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

