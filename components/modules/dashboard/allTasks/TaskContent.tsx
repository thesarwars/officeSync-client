/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, memo } from "react";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";
import TaskToolbar from "./TaskToolbar";
import GanttTabContent from "./components/GanttTabContent";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface TaskContentProps {
  activeView: string;
  onViewChange: (view: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (priority: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  onTodayClick: () => void;
  onMonthlyClick: () => void;
  projectIdFromUrl?: string | null;
}

const TaskContentInternal = memo(({
  activeView,
  onViewChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortBy,
  onSortChange,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  onTodayClick,
  onMonthlyClick,
  projectIdFromUrl,
}: TaskContentProps) => {
  //console.log("🎨 [Render] TaskContentInternal");

  const { data: statusesData, isLoading: statusesLoading } = useGetTaskStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  // Map UI sort options to API parameters
  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
      "Date Created": { sortBy: "createdAt", sortOrder: "desc" },
      "End Date": { sortBy: "endDate", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: undefined, sortOrder: undefined };
  }, [sortBy]);

  // Filter statuses based on selected filter
  const filteredStatuses = useMemo(() => {
    if (statusFilter === "All" || activeView === "gantt") return statuses;
    return statuses?.filter((s: any) => s?.name === statusFilter);
  }, [statuses, statusFilter, activeView]);

  if (statusesLoading) {
    return <LoadingSpinner className="h-[400px]" />;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <>
        {/* Fixed Toolbar */}
        <div className="flex-shrink-0 bg-gray-50 pb-4">
          <TaskToolbar
            activeView={activeView}
            onViewChange={onViewChange}
            onStatusChange={onStatusFilterChange}
            currentStatus={statusFilter}
            onPriorityChange={onPriorityFilterChange}
            currentPriority={priorityFilter}
            onSortChange={onSortChange}
            currentSort={sortBy}
            statuses={statuses}
            onTodayClick={onTodayClick}
            onMonthlyClick={onMonthlyClick}
            ganttViewMode={ganttViewMode}
          />
        </div>

        {/* Scrollable Content Area */}
        {activeView === "list" && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
            <div className="flex-1 bg-white rounded-lg overflow-auto">
              <div className="min-w-[850px] py-4">
                <TaskTableList 
                  statuses={filteredStatuses} 
                  projectId={projectIdFromUrl || undefined}
                  sortBy={apiSort.sortBy}
                  sortOrder={apiSort.sortOrder}
                  priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === "grid" && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
            <div className="flex-1 min-h-0 pb-4">
              <TaskBoard 
                statuses={filteredStatuses} 
                projectId={projectIdFromUrl || undefined}
                sortBy={apiSort.sortBy}
                sortOrder={apiSort.sortOrder}
                priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
              />
            </div>
          </div>
        )}

        {activeView === "gantt" && (
          <GanttTabContent
            statuses={statuses}
            projectId={projectIdFromUrl || undefined}
            sortBy={apiSort.sortBy}
            sortOrder={apiSort.sortOrder}
            priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
            ganttScrollToToday={ganttScrollToToday}
            ganttViewMode={ganttViewMode}
          />
        )}
      </>
    </div>
  );
});

TaskContentInternal.displayName = "TaskContentInternal";

const TaskContent = memo((props: TaskContentProps) => {
  return <TaskContentInternal {...props} />;
});

TaskContent.displayName = "TaskContent";

export default TaskContent;
