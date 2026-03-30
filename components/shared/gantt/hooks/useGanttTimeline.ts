import { useState, useMemo, useCallback, useEffect } from "react";
import { TimelineRange, TimelineMonth, GanttVisibleRow } from "../types";

export const COLUMN_WIDTH = 44;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MAX_TIMELINE_DAYS = 5000;
const MAX_SAFE_DAYS = 10000;

export const normalizeDate = (date: string | Date | null | undefined): Date | null => {
  if (!date) return null;

  let d: Date;
  if (typeof date === 'string') {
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

  const add = (d: string | Date | null | undefined) => {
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

  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const validTimestamps = collectTimestamps(visibleRows);

    // Fallback: no data — show a small window centered on today
    if (validTimestamps.length === 0) {
      const start = new Date(now);
      const end   = new Date(now);
      start.setDate(start.getDate() - 5);
      end.setDate(end.getDate() + 30);
      setTimelineRange(prev => {
        // Bail out if timestamps are identical — prevents getPosition from
        // recreating, which would make ALL rows fail their memo checks.
        if (prev.start.getTime() === start.getTime() && prev.end.getTime() === end.getTime()) {
          return prev;
        }
        return { start, end };
      });
      return;
    }

    let minTime = Infinity;
    let maxTime = -Infinity;
    for (const t of validTimestamps) {
      if (t < minTime) minTime = t;
      if (t > maxTime) maxTime = t;
    }

    const minDate = new Date(minTime);
    const maxDate = new Date(maxTime);

    if (viewMode === "daily") {
      const LEAD_DAYS   = 5;
      const TRAIL_DAYS  = 20;

      const anchorStart = new Date(Math.min(minDate.getTime(), now.getTime()));
      const anchorEnd   = new Date(Math.max(maxDate.getTime(), now.getTime()));

      const start = new Date(anchorStart);
      start.setDate(start.getDate() - LEAD_DAYS);

      const end = new Date(anchorEnd);
      end.setDate(end.getDate() + TRAIL_DAYS);

      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);

      setTimelineRange(prev => {
        if (prev.start.getTime() === start.getTime() && prev.end.getTime() === end.getTime()) {
          return prev; // identical range — skip state update → no re-render cascade
        }
        return { start, end };
      });
    } else {
      const start = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
      const end   = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);

      setTimelineRange(prev => {
        if (prev.start.getTime() === start.getTime() && prev.end.getTime() === end.getTime()) {
          return prev;
        }
        return { start, end };
      });
    }
  }, [visibleRows, viewMode]);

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
  }, [timelineRange]);

  const timelineMonths = useMemo(() => {
    const months: TimelineMonth[] = [];
    let currentMonth = -1;
    let currentDays = 0;
    let label = "";

    timelineDates.forEach(date => {
      if (date.getMonth() !== currentMonth) {
        if (currentMonth !== -1) {
          months.push({ label, daysCount: currentDays });
        }
        currentMonth = date.getMonth();
        currentDays = 1;
        label = `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
      } else {
        currentDays++;
      }
    });

    if (label) months.push({ label, daysCount: currentDays });
    return months;
  }, [timelineDates]);

  const startTimestamp = useMemo(() => {
    const d = normalizeDate(timelineRange.start);
    return d ? d.getTime() : new Date().setHours(0, 0, 0, 0);
  }, [timelineRange.start]);

  const expandTimelineIfNeeded = useCallback((date: Date) => {
    const d = normalizeDate(date);
    if (!d) return;

    const EXPANSION_DAYS = 60;
    const THRESHOLD_DAYS = 2;

    setTimelineRange(prev => {
      const newStart = new Date(prev.start);
      const newEnd = new Date(prev.end);
      let changed = false;

      const startThresholdDate = new Date(prev.start);
      startThresholdDate.setDate(startThresholdDate.getDate() + THRESHOLD_DAYS);

      if (d < startThresholdDate) {
        newStart.setDate(newStart.getDate() - EXPANSION_DAYS);
        changed = true;
      }

      const endThresholdDate = new Date(prev.end);
      endThresholdDate.setDate(endThresholdDate.getDate() - THRESHOLD_DAYS);

      if (d > endThresholdDate) {
        newEnd.setDate(newEnd.getDate() + EXPANSION_DAYS);
        changed = true;
      }

      return changed ? { start: newStart, end: newEnd } : prev;
    });
  }, []);

  const getPosition = useCallback((date: string | Date) => {
    const d = normalizeDate(date);
    if (!d) return 0;

    const timestamp = d.getTime();
    const diffTime = timestamp - startTimestamp;
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * COLUMN_WIDTH;
  }, [startTimestamp]);

  return {
    timelineRange,
    timelineDates,
    timelineMonths,
    getPosition,
    expandTimelineIfNeeded,
  };
};
