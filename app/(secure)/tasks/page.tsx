"use client";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskContent from "@/components/modules/dashboard/allTasks/TaskContent";
import TaskHeader from "@/components/modules/dashboard/allTasks/TaskHeader";
import TaskToolbar from "@/components/modules/dashboard/allTasks/TaskToolbar";
import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";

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

  const { data: statusesData } = useGetTaskStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  const [statusFilter, setStatusFilter] = useState("All");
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
      <TaskHeader onCreateTask={handleCreateTask} />

      <TaskToolbar
        activeView={activeView}
        onViewChange={setActiveView}
        onStatusChange={setStatusFilter}
        currentStatus={statusFilter}
        onSortChange={setSortBy}
        currentSort={sortBy}
        statuses={statuses}
        onTodayClick={handleTodayClick}
        onMonthlyClick={handleMonthlyClick}
        ganttViewMode={ganttViewMode}
      />

      <div className="w-full h-full overflow-x-auto mb-6">
        <TaskContent
          activeView={activeView}
          onCreateTask={handleCreateTask}
          ganttScrollToToday={ganttScrollToToday}
          ganttViewMode={ganttViewMode}
          projectIdFromUrl={projectIdFromUrl}
          statusFilter={statusFilter}
          sortBy={sortBy}
        />
      </div>

      {/* Modal for md and larger screens */}
      <div className="hidden md:block">
        <CreateTaskModal isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
      </div>

      {/* Drawer for sm and xs screens */}
      <div className="block md:hidden">
        <CreateTaskDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
      </div>
    </div>
  );
};

export default TasksPage;
