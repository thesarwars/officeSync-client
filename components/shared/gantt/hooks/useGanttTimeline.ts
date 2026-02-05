import { useState, useMemo, useCallback, useEffect } from "react";
import { TimelineRange, TimelineMonth, GanttProjectData } from "../types";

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
  
  // গার্বেজ স্ট্রিং এর জন্য NaN চেক
  if (isNaN(d.getTime())) return null;
  
  d.setHours(0, 0, 0, 0);
  return d;
};

export const useGanttTimeline = (projectData: GanttProjectData | null, viewMode: "daily" | "monthly") => {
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

    if (!projectData) {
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

    if (projectData.project.startDate) addIfValid(projectData.project.startDate);
    if (projectData.project.endDate) addIfValid(projectData.project.endDate);

    projectData.tasks.forEach((t) => {
      addIfValid(t.startTime);
      addIfValid(t.endTime);
    });

    projectData.labels.forEach((l) => {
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
  }, [projectData, viewMode]);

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

    const EXPANSION_DAYS = 15;
    const THRESHOLD_DAYS = 5;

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




// import { useState, useMemo, useCallback, useEffect } from "react";
// import { TimelineRange, TimelineMonth, GanttProjectData } from "../types";

// export const COLUMN_WIDTH = 44;

// // Month names for fast label generation (replaces slow toLocaleDateString)
// const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
//                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// // Timeline limits
// const MAX_TIMELINE_DAYS = 5000; // ~13.7 years
// const MAX_SAFE_DAYS = 10000;    // Safety limit to prevent infinite loops

// export const normalizeDate = (date: string | Date) => {
//   if (!date) return new Date();
  
//   if (typeof date === 'string') {
//     // Take only the date part to avoid timezone rollovers from 23:59:59Z
//     const datePart = date.includes('T') ? date.split('T')[0] : date;
//     const d = new Date(datePart + 'T00:00:00');
//     if (isNaN(d.getTime())) return new Date(date); // Fallback if parsing fails
//     return d;
//   }
  
//   // Check if already normalized (all time components are 0)
//   if (date.getHours() === 0 && date.getMinutes() === 0 && 
//       date.getSeconds() === 0 && date.getMilliseconds() === 0) {
//     return date; // Already normalized, avoid creating new object
//   }
  
//   const d = new Date(date);
//   d.setHours(0, 0, 0, 0);
//   return d;
// };

// export const useGanttTimeline = (projectData: GanttProjectData | null, viewMode: "daily" | "monthly") => {
//   const [timelineRange, setTimelineRange] = useState<TimelineRange>(() => {
//     const now = normalizeDate(new Date());
//     return {
//       start: new Date(now.getFullYear(), now.getMonth(), 1),
//       end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
//     };
//   });

//   useEffect(() => {
//     if (!projectData) {
//       const now = normalizeDate(new Date());
//       setTimelineRange({
//         start: new Date(now.getFullYear(), now.getMonth(), 1),
//         end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
//       });
//       return;
//     }

//     const allDates: Date[] = [];
//     if (projectData.project.startDate) allDates.push(normalizeDate(projectData.project.startDate));
//     if (projectData.project.endDate) allDates.push(normalizeDate(projectData.project.endDate));

//     projectData.tasks.forEach((t) => {
//       allDates.push(normalizeDate(t.startTime));
//       allDates.push(normalizeDate(t.endTime));
//     });

//     projectData.labels.forEach((l) => {
//       l.events.forEach((e) => {
//         allDates.push(normalizeDate(e.activeFrom));
//         allDates.push(normalizeDate(e.activeTo));
//       });
//     });

//     if (allDates.length === 0) {
//       const now = normalizeDate(new Date());
//       allDates.push(new Date(now.getFullYear(), now.getMonth(), 1));
//       allDates.push(new Date(now.getFullYear(), now.getMonth() + 1, 0));
//     }

//     // FIX: Use loop instead of spread operator to prevent stack overflow with large datasets
//     let minTime = Infinity;
//     let maxTime = -Infinity;
    
//     for (const date of allDates) {
//       const time = date.getTime();
//       if (time < minTime) minTime = time;
//       if (time > maxTime) maxTime = time;
//     }
    
//     const minDate = new Date(minTime);
//     const maxDate = new Date(maxTime);

//     // Add buffers: 15 days on each side to ensure the timeline feels "roomy"
//     const BUFFER_DAYS = 15;
    
//     if (viewMode === "daily") {
//       const now = normalizeDate(new Date());
//       const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
//       const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

//       // Final start/end should be the min/max of current month VS data
//       // We only apply a buffer to the right for initial load to keep the left side clean
//       const start = new Date(Math.min(minDate.getTime(), currentMonthStart.getTime()));
      
//       const end = new Date(Math.max(maxDate.getTime(), currentMonthEnd.getTime()));
//       end.setDate(end.getDate() + BUFFER_DAYS);
      
//       start.setHours(0, 0, 0, 0);
//       end.setHours(0, 0, 0, 0);

//       setTimelineRange({ start, end });
//     } else {
//       const start = new Date(minDate.getFullYear(), minDate.getMonth() - 1, 1);
//       const end = new Date(maxDate.getFullYear(), maxDate.getMonth() + 2, 0);
//       setTimelineRange({ start, end });
//     }
//   }, [projectData, viewMode]);

//   const timelineDates = useMemo(() => {
//     const dates = [];
//     const current = new Date(timelineRange.start);
//     let count = 0;
    
//     while (current <= timelineRange.end && count < MAX_TIMELINE_DAYS) {
//       // Safety check to prevent infinite loops
//       if (count >= MAX_SAFE_DAYS) {
//         console.error('Timeline calculation exceeded safety limit. Check date range.');
//         break;
//       }
      
//       dates.push(new Date(current));
//       current.setDate(current.getDate() + 1);
//       count++;
//     }
    
//     return dates;
//   }, [timelineRange]);

//   const timelineMonths = useMemo(() => {
//     const months: TimelineMonth[] = [];
//     let currentMonth = -1;
//     let currentDays = 0;
//     let label = "";

//     timelineDates.forEach(date => {
//       if (date.getMonth() !== currentMonth) {
//         if (currentMonth !== -1) {
//           months.push({ label, daysCount: currentDays });
//         }
//         currentMonth = date.getMonth();
//         currentDays = 1;
//         // FIX: Use fast string concatenation instead of slow toLocaleDateString
//         label = `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
//       } else {
//         currentDays++;
//       }
//     });
    
//     if (label) months.push({ label, daysCount: currentDays });
//     return months;
//   }, [timelineDates]);

//   // FIX: Memoize start timestamp for getPosition optimization
//   const startTimestamp = useMemo(() => {
//     return normalizeDate(timelineRange.start).getTime();
//   }, [timelineRange.start]);

//   const expandTimelineIfNeeded = useCallback((date: Date) => {
//     const d = normalizeDate(date);
//     const EXPANSION_DAYS = 15;
//     const THRESHOLD_DAYS = 5;

//     setTimelineRange(prev => {
//       const newStart = new Date(prev.start);
//       const newEnd = new Date(prev.end);
//       let changed = false;

//       // Expand left if we are within the threshold of the start
//       const startThresholdDate = new Date(prev.start);
//       startThresholdDate.setDate(startThresholdDate.getDate() + THRESHOLD_DAYS);

//       if (d < startThresholdDate) {
//         newStart.setDate(newStart.getDate() - EXPANSION_DAYS);
//         changed = true;
//       }
      
//       // Expand right if we are within the threshold of the end
//       const endThresholdDate = new Date(prev.end);
//       endThresholdDate.setDate(endThresholdDate.getDate() - THRESHOLD_DAYS);

//       if (d > endThresholdDate) {
//         newEnd.setDate(newEnd.getDate() + EXPANSION_DAYS);
//         changed = true;
//       }

//       return changed ? { start: newStart, end: newEnd } : prev;
//     });
//   }, []);

//   // FIX: Optimized getPosition with memoized start timestamp
//   const getPosition = useCallback((date: string | Date) => {
//     let timestamp: number;
    
//     if (typeof date === 'string') {
//       // Parse string date efficiently without creating unnecessary Date objects
//       const datePart = date.includes('T') ? date.split('T')[0] : date;
//       timestamp = new Date(datePart + 'T00:00:00').getTime();
//     } else {
//       // Use existing Date's timestamp directly
//       timestamp = date.getTime();
//     }
    
//     const diffTime = timestamp - startTimestamp;
//     const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
//     return diffDays * COLUMN_WIDTH;
//   }, [startTimestamp]);

//   return {
//     timelineRange,
//     timelineDates,
//     timelineMonths,
//     getPosition,
//     expandTimelineIfNeeded,
//   };
//   };

