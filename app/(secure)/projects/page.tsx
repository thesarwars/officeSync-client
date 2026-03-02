"use client";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import ProjectContent from "@/components/modules/dashboard/allProjects/ProjectContent";
import ProjectHeader from "@/components/modules/dashboard/allProjects/ProjectHeader";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useGetProjectStatusesQuery } from "@/lib/api/settingsApi";

const AllProjectsPage = () => {
  const [activeView, setActiveView] = useState("list");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [ganttScrollToToday, setGanttScrollToToday] = useState(false);
  const [ganttViewMode, setGanttViewMode] = useState<"daily" | "monthly">(
    "daily"
  );
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Inside AllProjectsPage
// const pageRenderCount = useRef(0);

// useEffect(() => {
//   pageRenderCount.current++;
//   console.log(`📄 PAGE Rendered: ${pageRenderCount.current} times`);
// });


  // Filter and Sort State
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("New to Old");

  // Fetch project statuses
  const { data: statusesData, isLoading } = useGetProjectStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  const handleCreateProject = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const handleTodayClick = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    // Switch to daily view and scroll to today
    setGanttViewMode("daily");
    setGanttScrollToToday(true);
    // timeoutRef.current = setTimeout(() => setGanttScrollToToday(false), 100);
     timeoutRef.current = setTimeout(() => {
      setGanttScrollToToday(false);
      timeoutRef.current = null; // clear the reference
    }, 100);
  }, []);

  const handleMonthlyClick = useCallback(() => {
    // Toggle between daily and monthly view
    setGanttViewMode((prev) => (prev === "daily" ? "monthly" : "daily"));
  }, []);

  return (
    <div className="flex flex-col h-full px-4 md:px-6 pt-20 md:pt-0 bg-gray-50 overflow-hidden">
      <ProjectHeader onCreateProject={handleCreateProject} />
      <div className="flex-1 overflow-hidden">
        <ProjectContent
          activeView={activeView}
          ganttScrollToToday={ganttScrollToToday}
          ganttViewMode={ganttViewMode}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          sortBy={sortBy}
          statuses={statuses}
          isLoading={isLoading}
          onViewChange={setActiveView}
          onStatusFilterChange={setStatusFilter}
          onPriorityFilterChange={setPriorityFilter}
          onSortChange={setSortBy}
          onTodayClick={handleTodayClick}
          onMonthlyClick={handleMonthlyClick}
        />
      </div>

      <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default AllProjectsPage;
