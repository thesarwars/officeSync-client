"use client";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import ProjectContent from "@/components/modules/dashboard/allProjects/ProjectContent";
import ProjectHeader from "@/components/modules/dashboard/allProjects/ProjectHeader";
import ProjectToolbar from "@/components/modules/dashboard/allProjects/ProjectToolbar";
import { useState, useEffect, useRef } from "react";

const AllProjectsPage = () => {
  const [activeView, setActiveView] = useState("list");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [ganttScrollToToday, setGanttScrollToToday] = useState(false);
  const [ganttViewMode, setGanttViewMode] = useState<"daily" | "monthly">(
    "daily"
  );
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  const handleCreateProject = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleFilter = () => {
    console.log("Filter clicked");
  };

  const handleSort = () => {
    console.log("Sort clicked");
  };

  const handleTodayClick = () => {
    // Switch to daily view and scroll to today
    setGanttViewMode("daily");
    setGanttScrollToToday(true);
    timeoutRef.current = setTimeout(() => setGanttScrollToToday(false), 100);
  };

  const handleMonthlyClick = () => {
    // Toggle between daily and monthly view
    setGanttViewMode((prev) => (prev === "daily" ? "monthly" : "daily"));
  };

  return (
    <div className="flex flex-col h-full px-4 md:px-6 pt-20 md:pt-0 bg-gray-50">
      <ProjectHeader onCreateProject={handleCreateProject} />

      <ProjectToolbar
        activeView={activeView}
        onViewChange={setActiveView}
        onFilter={handleFilter}
        onSort={handleSort}
        onTodayClick={handleTodayClick}
        onMonthlyClick={handleMonthlyClick}
        ganttViewMode={ganttViewMode}
      />

      <div className="w-full h-full overflow-x-auto">
        <ProjectContent
          activeView={activeView}
          ganttScrollToToday={ganttScrollToToday}
          ganttViewMode={ganttViewMode}
        />
      </div>

      <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default AllProjectsPage;
