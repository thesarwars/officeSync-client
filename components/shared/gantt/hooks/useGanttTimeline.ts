import { useState, useMemo, useCallback, useEffect } from "react";
import { TimelineRange, TimelineMonth, GanttProjectData } from "../types";

export const COLUMN_WIDTH = 44;

export const useGanttTimeline = (projectData: GanttProjectData | null, viewMode: "daily" | "monthly") => {
  const [timelineRange, setTimelineRange] = useState<TimelineRange>(() => {
    const now = new Date();
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
    };
  });

  useEffect(() => {
    if (!projectData) {
      const now = new Date();
      setTimelineRange({
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      });
      return;
    }

    const allDates: Date[] = [];
    if (projectData.project.startDate) allDates.push(new Date(projectData.project.startDate));
    if (projectData.project.endDate) allDates.push(new Date(projectData.project.endDate));

    projectData.tasks.forEach((t) => {
      allDates.push(new Date(t.startTime));
      allDates.push(new Date(t.endTime));
    });

    projectData.labels.forEach((l) => {
      l.events.forEach((e) => {
        allDates.push(new Date(e.activeFrom));
        allDates.push(new Date(e.activeTo));
      });
    });

    if (allDates.length === 0) {
      const now = new Date();
      allDates.push(new Date(now.getFullYear(), now.getMonth(), 1));
      allDates.push(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    }

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

    if (viewMode === "daily") {
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const start = new Date(Math.min(minDate.getTime(), currentMonthStart.getTime()));
      const end = new Date(Math.max(maxDate.getTime(), currentMonthEnd.getTime()));
      
      // Ensure we start at the beginning of the day/month
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      setTimelineRange({ start, end });
    } else {
      const start = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
      const end = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);
      setTimelineRange({ start, end });
    }
  }, [projectData, viewMode]);

  const timelineDates = useMemo(() => {
    const dates = [];
    const current = new Date(timelineRange.start);
    let count = 0;
    while (current <= timelineRange.end && count < 1000) {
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
        label = date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      } else {
        currentDays++;
      }
    });
    if (label) months.push({ label, daysCount: currentDays });
    return months;
  }, [timelineDates]);

  const expandTimelineIfNeeded = useCallback((date: Date) => {
    setTimelineRange(prev => {
      let newStart = prev.start;
      let newEnd = prev.end;
      let changed = false;

      if (date < prev.start) {
        newStart = new Date(date.getFullYear(), date.getMonth() - 1, 1);
        changed = true;
      }
      if (date > prev.end) {
        newEnd = new Date(date.getFullYear(), date.getMonth() + 1, new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate());
        changed = true;
      }

      return changed ? { start: newStart, end: newEnd } : prev;
    });
  }, []);

  const getPosition = useCallback((date: string | Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const s = new Date(timelineRange.start);
    s.setHours(0, 0, 0, 0);
    const diffTime = d.getTime() - s.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * COLUMN_WIDTH;
  }, [timelineRange.start]);

  return {
    timelineRange,
    timelineDates,
    timelineMonths,
    getPosition,
    expandTimelineIfNeeded,
  };
};
