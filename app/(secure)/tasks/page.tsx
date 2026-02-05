"use client";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskContent from "@/components/modules/dashboard/allTasks/TaskContent";
import TaskHeader from "@/components/modules/dashboard/allTasks/TaskHeader";
import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "next/navigation";
const TasksPage = () => {
  const [activeView, setActiveView] = useState("list");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [ganttScrollToToday, setGanttScrollToToday] = useState(false);
  const [ganttViewMode, setGanttViewMode] = useState<"daily" | "monthly">(
    "daily"
  );
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchParams = useSearchParams();

  // Get projectId from query parameters
  const projectIdFromUrl = useMemo(() => {
    return searchParams.get("projectId");
  }, [searchParams]);

  // statuses is no longer used here as it's passed/fetched in TaskContent

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("New to Old");

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCreateTask = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };


  const handleTodayClick = () => {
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
  };

  const handleMonthlyClick = () => {
    // Toggle between daily and monthly view
    setGanttViewMode((prev) => (prev === "daily" ? "monthly" : "daily"));
  };

  return (
    <div className="flex flex-col h-full px-4 md:px-6 pt-20 md:pt-0 bg-gray-50 overflow-hidden">
      <TaskHeader onCreateTask={handleCreateTask} />

      <div className="flex-1 overflow-hidden">
        <TaskContent
          activeView={activeView}
          onViewChange={setActiveView}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          ganttScrollToToday={ganttScrollToToday}
          ganttViewMode={ganttViewMode}
          onTodayClick={handleTodayClick}
          onMonthlyClick={handleMonthlyClick}
          projectIdFromUrl={projectIdFromUrl}
        />
      </div>

      {/* Modal for md and larger screens */}
      {isDrawerOpen && (
        <div className="hidden md:block">
          <CreateTaskModal isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
        </div>
      )}

      {/* Drawer for sm and xs screens */}
      {isDrawerOpen && (
        <div className="block md:hidden">
          <CreateTaskDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
        </div>
      )}
    </div>
  );
};

export default TasksPage;
