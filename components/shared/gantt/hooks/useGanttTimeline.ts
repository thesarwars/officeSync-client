import { useState, useMemo, useCallback, useEffect } from "react";
import { TimelineRange, TimelineMonth, GanttData } from "../types";

export const COLUMN_WIDTH = 44;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MAX_TIMELINE_DAYS = 5000;
const MAX_SAFE_DAYS = 10000;

// --- UPDATE 1: Safe normalizeDate ---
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

export const useGanttTimeline = (ganttData: GanttData | null, viewMode: "daily" | "monthly") => {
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

    if (!ganttData) {
      setTimelineRange({
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      });
      return;
    }

    // --- UPDATE 2: Valid Date Collection ---
    const validTimestamps: number[] = [];
    const addIfValid = (d: string | Date | undefined | null) => {
      const normalized = normalizeDate(d);
      if (normalized) validTimestamps.push(normalized.getTime());
    };

    if (ganttData.project.startDate) addIfValid(ganttData.project.startDate);
    if (ganttData.project.endDate) addIfValid(ganttData.project.endDate);

    ganttData.tasks.forEach((t) => {
      addIfValid(t.startTime);
      addIfValid(t.endTime);
    });

    ganttData.labels.forEach((l) => {
      l.events.forEach((e) => {
        addIfValid(e.activeFrom);
        addIfValid(e.activeTo);
      });
    });

    // --- UPDATE 3: Infinity Protection & Fallback ---
    if (validTimestamps.length === 0) {
      setTimelineRange({
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      });
      return;
    }

    let minTime = Infinity;
    let maxTime = -Infinity;
    
    for (const time of validTimestamps) {
      if (time < minTime) minTime = time;
      if (time > maxTime) maxTime = time;
    }
    
    const minDate = new Date(minTime);
    const maxDate = new Date(maxTime);
    const BUFFER_DAYS = 15;
    
    if (viewMode === "daily") {
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const start = new Date(Math.min(minDate.getTime(), currentMonthStart.getTime()));
      const end = new Date(Math.max(maxDate.getTime(), currentMonthEnd.getTime()));
      end.setDate(end.getDate() + BUFFER_DAYS);
      
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);

      setTimelineRange({ start, end });
    } else {
      const start = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
      const end = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);
      setTimelineRange({ start, end });
    }
  }, [ganttData, viewMode]);

  const timelineDates = useMemo(() => {
    const dates = [];
    const current = new Date(timelineRange.start);
    // Safety check for invalid dates in range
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
    return d ? d.getTime() : new Date().setHours(0,0,0,0);
  }, [timelineRange.start]);

  const expandTimelineIfNeeded = useCallback((date: Date) => {
    const d = normalizeDate(date);
    if (!d) return; // Ignore invalid expansion dates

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

  const getDateFromPosition = useCallback((pixelX: number) => {
    const days = Math.floor(pixelX / COLUMN_WIDTH);
    const date = new Date(startTimestamp);
    date.setDate(date.getDate() + days);
    return date;
  }, [startTimestamp]);

  return {
    timelineRange,
    timelineDates,
    timelineMonths,
    getPosition,
    getDateFromPosition,
    expandTimelineIfNeeded,
  };
};




