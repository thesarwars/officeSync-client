import { useState, useMemo, useCallback } from "react";
import { TimelineRange, GanttVisibleRow, MS_PER_DAY } from "../types";

export const COLUMN_WIDTH = 44;
const MAX_SAFE_DAYS = 3650; // Safety cap to prevent UI crashes

export const normalizeDate = (date: string | Date | number | null | undefined): Date | null => {
  if (!date) return null;

  let d: Date;
  if (typeof date === 'string') {
    const datePart = date.includes('T') ? date.split('T')[0] : date;
    const parts = datePart.split('-').map(Number);
    if (parts.length === 3 && !parts.some(isNaN)) {
      d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0));
    } else {
      d = new Date(date);
    }
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
};

/** Extract valid timestamps from a flat list of GanttVisibleRows */
const collectTimestamps = (rows: GanttVisibleRow[]): number[] => {
  const timestamps: number[] = [];

  const YEAR_2000_MS = 946684800000;

  for (const row of rows) {
    if (row.type === 'project' || row.type === 'task' || row.type === 'subtask') {
      const start = normalizeDate(row.startDate);
      const end   = normalizeDate(row.endDate);
      
      // Filter out Epoch 0 (1970) or very old dates
      if (start && start.getTime() > YEAR_2000_MS) {
        timestamps.push(start.getTime());
        // If no end date, pad with 5 days for the range calculation
        if (!end) timestamps.push(start.getTime() + 5 * MS_PER_DAY);
      }
      
      if (end && end.getTime() > YEAR_2000_MS) {
        timestamps.push(end.getTime());
      }

      if (row.labels) {
        for (const label of row.labels) {
          const lDate = normalizeDate(label.activeFrom);
          if (lDate && lDate.getTime() > YEAR_2000_MS) timestamps.push(lDate.getTime());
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
    let min = Infinity;
    let max = -Infinity;
    for (const t of validTimestamps) {
      if (t < min) min = t;
      if (t > max) max = t;
    }
    return { min, max };
  }, [validTimestamps]);

  // ─── STICKY ANCHOR LOGIC ──────────────────────────────────────────────────
  // We use a large buffer and "lazy expansion" to keep the anchor (startTimestamp)
  // as stable as possible. If the anchor never moves, existing bars never re-render.

  const [prevMinMax, setPrevMinMax] = useState({ min: 0, max: 0 });
  const { min, max } = currentMinMax;
  const count = validTimestamps.length;

  const EXPANSION_BUFFER_MS = 30 * MS_PER_DAY;

  if (min !== prevMinMax.min || max !== prevMinMax.max) {
    setPrevMinMax({ min, max });

    const currentStart = timelineRange.start.getTime();
    const currentEnd   = timelineRange.end.getTime();

    let newStart = currentStart;
    let newEnd   = currentEnd;
    let changed  = false;

    if (count === 0) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const todayTs = today.getTime();
      
      newStart = todayTs;
      newEnd   = todayTs + 30 * MS_PER_DAY;
      changed  = true;
    } else {
      // 1. Expand LEFT (Backward) only if data falls outside current view
      // We NEVER move the start to the right during a session, as that 
      // shifts ALL existing bars.
      if (min < currentStart + 5 * MS_PER_DAY) {
        newStart = min - EXPANSION_BUFFER_MS;
        changed  = true;
      }

      // 2. Expand RIGHT (Forward) to accommodate new data
      if (max > currentEnd - 5 * MS_PER_DAY) {
        newEnd = max + EXPANSION_BUFFER_MS;
        changed = true;
      }
    }

    if (changed) {
      // Round to start of day for consistency
      const finalStart = new Date(newStart);
      finalStart.setUTCHours(0, 0, 0, 0);
      const finalEnd = new Date(newEnd);
      finalEnd.setUTCHours(0, 0, 0, 0);
      
      setTimelineRange({ start: finalStart, end: finalEnd });
    }
  }

  const timelineDates = useMemo(() => {
    const startTs = timelineRange.start.getTime();
    const endTs   = timelineRange.end.getTime();
    if (isNaN(startTs) || isNaN(endTs)) return [];

    const diffDays = Math.round((endTs - startTs) / MS_PER_DAY);
    const count    = Math.min(diffDays + 1, MAX_SAFE_DAYS);

    return Array.from({ length: count }, (_, i) => new Date(startTs + i * MS_PER_DAY));
  }, [timelineRange.start, timelineRange.end]);

  const startTimestamp = useMemo(() => timelineRange.start.getTime(), [timelineRange.start]);

  const getPosition = useCallback((date: string | Date | number) => {
    const d = normalizeDate(date);
    if (!d) return 0;
    // Calculate fractional position to avoid rounding drift
    const diffMs = d.getTime() - startTimestamp;
    return (diffMs / MS_PER_DAY) * COLUMN_WIDTH;
  }, [startTimestamp]);

  const expandTimelineIfNeeded = useCallback((dates: (Date | number | string)[]) => {
    setTimelineRange(prev => {
      let newStart = prev.start.getTime();
      let newEnd   = prev.end.getTime();
      let changed  = false;

      const EXPANSION_MS = 60 * MS_PER_DAY;
      const THRESHOLD_MS = 2  * MS_PER_DAY;

      for (const d of dates) {
        const normalized = normalizeDate(d);
        if (!normalized) continue;
        const time = normalized.getTime();

        if (time < prev.start.getTime() + THRESHOLD_MS) {
          newStart = Math.min(newStart, time - EXPANSION_MS);
          changed  = true;
        }
        if (time > prev.end.getTime() - THRESHOLD_MS) {
          newEnd  = Math.max(newEnd, time + EXPANSION_MS);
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
