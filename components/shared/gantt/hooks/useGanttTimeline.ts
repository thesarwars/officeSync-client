import { useState, useMemo, useCallback } from "react";
import { TimelineRange, GanttVisibleRow, MS_PER_DAY } from "../types";

export const COLUMN_WIDTH = 44;
const MAX_SAFE_DAYS = 3650; // Safety cap to prevent UI crashes

/**
 * Standardizes any date input (string, Date, number) into a UTC Midnight timestamp.
 * This is the single source of truth for all date-to-integer conversions in the Gantt.
 */
export const normalizeToUtcTimestamp = (date: string | Date | number | null | undefined): number | null => {
  if (!date) return null;

  let d: Date;
  if (typeof date === 'string') {
    // Handle standard YYYY-MM-DD and ISO strings
    const datePart = date.includes('T') ? date.split('T')[0] : date;
    const [y, m, d_part] = datePart.split('-').map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d_part)) {
      return Date.UTC(y, m - 1, d_part, 0, 0, 0, 0);
    }
    d = new Date(date);
  } else if (date instanceof Date) {
    d = date;
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) return null;
  // Force to UTC midnight to eliminate timezone-related positioning bugs
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0);
};

/** Extract valid timestamps from a flat list of GanttVisibleRows */
const collectTimestamps = (rows: GanttVisibleRow[]): number[] => {
  const timestamps: number[] = [];
  const YEAR_2000_MS = 946684800000;

  for (const row of rows) {
    if (row.type === 'project' || row.type === 'task' || row.type === 'subtask') {
      const start = row.startDate; 
      const end   = row.endDate; 
      
      if (typeof start === 'number' && start > YEAR_2000_MS) {
        timestamps.push(start);
        if (typeof end !== 'number') {
           // Fallback for auto-generating a width if no end date exists
           timestamps.push(start + 5 * MS_PER_DAY);
        }
      }
      
      if (typeof end === 'number' && end > YEAR_2000_MS) {
        timestamps.push(end);
      }

      if (row.labels) {
        for (const label of row.labels) {
          const lDate = label.activeFrom; 
          if (typeof lDate === 'number' && lDate > YEAR_2000_MS) {
            timestamps.push(lDate);
          }
        }
      }
    }
  }

  return timestamps;
};

export const useGanttTimeline = (visibleRows: GanttVisibleRow[]) => {
  const [timelineRange, setTimelineRange] = useState<TimelineRange>(() => {
    const now = new Date();
    const utcNow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return {
      start: new Date(utcNow - 5 * MS_PER_DAY),
      end: new Date(utcNow + 30 * MS_PER_DAY),
    };
  });

  const validTimestamps = useMemo(() => collectTimestamps(visibleRows), [visibleRows]);

  const currentMinMax = useMemo(() => {
    if (validTimestamps.length === 0) return { min: 0, max: 0 };
    let minTs = Infinity;
    let maxTs = -Infinity;
    for (const t of validTimestamps) {
      if (t < minTs) minTs = t;
      if (t > maxTs) maxTs = t;
    }
    return { min: minTs, max: maxTs };
  }, [validTimestamps]);

  // ─── STICKY ANCHOR LOGIC ──────────────────────────────────────────────────
  // Keeps the startTimestamp stable to prevent unnecessary re-renders of all rows.
  const [prevMinMax, setPrevMinMax] = useState({ min: 0, max: 0 });
  const { min, max } = currentMinMax;

  const EXPANSION_BUFFER_MS = 30 * MS_PER_DAY;

  if (min !== prevMinMax.min || max !== prevMinMax.max) {
    setPrevMinMax({ min, max });

    const currentStartTs = timelineRange.start.getTime();
    const currentEndTs   = timelineRange.end.getTime();

    let newStartTs = currentStartTs;
    let newEndTs   = currentEndTs;
    let changed    = false;

    if (validTimestamps.length === 0) {
      const now = new Date();
      const todayTs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
      newStartTs = todayTs - 5 * MS_PER_DAY;
      newEndTs   = todayTs + 30 * MS_PER_DAY;
      changed    = true;
    } else {
      // Expand LEFT (Backward) only if data falls outside current view
      if (min < currentStartTs + 5 * MS_PER_DAY) {
        newStartTs = min - EXPANSION_BUFFER_MS;
        changed    = true;
      }
      // Expand RIGHT (Forward) to accommodate new data
      if (max > currentEndTs - 5 * MS_PER_DAY) {
        newEndTs = max + EXPANSION_BUFFER_MS;
        changed = true;
      }
    }

    if (changed) {
      setTimelineRange({ 
        start: new Date(newStartTs), 
        end: new Date(newEndTs) 
      });
    }
  }

  const timelineDates = useMemo(() => {
    const startTs = timelineRange.start.getTime();
    const endTs   = timelineRange.end.getTime();
    if (isNaN(startTs) || isNaN(endTs)) return [];

    const diffDays = Math.round((endTs - startTs) / MS_PER_DAY);
    const dateCount = Math.min(diffDays + 1, MAX_SAFE_DAYS);

    return Array.from({ length: dateCount }, (_, i) => new Date(startTs + i * MS_PER_DAY));
  }, [timelineRange.start, timelineRange.end]);

  const anchorTimestamp = useMemo(() => timelineRange.start.getTime(), [timelineRange.start]);

  const getPosition = useCallback((date: string | Date | number) => {
    const ts = normalizeToUtcTimestamp(date);
    if (ts === null) return 0;
    return ((ts - anchorTimestamp) / MS_PER_DAY) * COLUMN_WIDTH;
  }, [anchorTimestamp]);

  const expandTimelineIfNeeded = useCallback((datesIn: (number)[]) => {
    setTimelineRange(prev => {
      let newStartTs = prev.start.getTime();
      let newEndTs   = prev.end.getTime();
      let changed    = false;

      const EXPANSION_MS = 60 * MS_PER_DAY;
      const THRESHOLD_MS = 2  * MS_PER_DAY;

      for (const time of datesIn) {
        if (time < newStartTs + THRESHOLD_MS) {
          newStartTs = Math.min(newStartTs, time - EXPANSION_MS);
          changed  = true;
        }
        if (time > newEndTs - THRESHOLD_MS) {
          newEndTs  = Math.max(newEndTs, time + EXPANSION_MS);
          changed = true;
        }
      }

      return changed ? { start: new Date(newStartTs), end: new Date(newEndTs) } : prev;
    });
  }, []);

  return {
    timelineRange,
    timelineDates,
    getPosition,
    expandTimelineIfNeeded,
  };
};
