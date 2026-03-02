/* eslint-disable @typescript-eslint/no-explicit-any */

import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import { memo, useMemo } from "react";

interface GanttTabContentProps {
  statusFilter: string;
  statuses: any[];
  onToggleProject: (projectId: string) => void;
  expandedProjects: Set<string>;
  expandedProjectId: string | null;
  ganttData: any;
  ganttApiData: any;
  ganttLoading: boolean;
  ganttFetching: boolean;
  ganttError: any;
  apiSort: { sortBy?: string; sortOrder?: string };
  sortBy: string;
  isGanttSidebarOpen: boolean;
  setIsGanttSidebarOpen: (open: boolean) => void;
  ganttScrollToToday: boolean;
  ganttViewMode: "daily" | "monthly";
  onUpdateTaskDuration: (params: any) => Promise<any>;
  onUpdateLabelEvent: (params: any) => Promise<any>;
  onDeleteLabelEvent: (params: any) => Promise<any>;
}

const GanttTabContent = memo(({
  statusFilter,
  statuses,
  onToggleProject,
  expandedProjects,
  expandedProjectId,
  ganttData,
  ganttApiData,
  ganttLoading,
  ganttFetching,
  ganttError,
  apiSort,
  sortBy,
  isGanttSidebarOpen,
  setIsGanttSidebarOpen,
  ganttScrollToToday,
  ganttViewMode,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  onDeleteLabelEvent
}: GanttTabContentProps) => {
  //console.log("🎨 [Render] GanttTabContent");
  const expandedProjectDetails = useMemo(() => {
    if (!expandedProjectId || !ganttApiData?.project) return null;
    
    // The ganttApiData already includes the project details
    const project = ganttApiData?.project;
    
    return {
      project: { 
        id: project?.id, 
        name: project?.name, 
        startDate: project?.startDate, 
        endDate: project?.endDate, 
        status: project?.status 
      },
      tasks: ganttApiData?.tasks || [],
      labels: ganttApiData?.labels || []
    };
  }, [expandedProjectId, ganttApiData]);

  return (
    <div className="flex-1 overflow-hidden min-h-0 pb-6 lg:pb-0">
      <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
        <div className="flex-shrink-0 border-b border-gray-100 flex items-center px-4 py-2 xl:hidden">
            <button 
            onClick={() => setIsGanttSidebarOpen(!isGanttSidebarOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-all text-sm font-medium border border-gray-200"
            >
              {isGanttSidebarOpen ? <BsLayoutSidebarInset className="w-4 h-4" /> : <BsLayoutSidebar className="w-4 h-4" />}
              <span>{isGanttSidebarOpen ? 'Hide List' : 'Show List'}</span>
            </button>
        </div>
        
        <div className="flex-1 flex overflow-hidden min-h-0 relative">
            <div 
              className={`absolute xl:relative z-20 bg-white shadow-xl xl:shadow-none transition-all duration-300 ease-in-out border-r border-gray-200 h-full overflow-hidden ${
                isGanttSidebarOpen ? "translate-x-0 w-[280px] xl:w-[340px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
              }`}
            >
              <GanttProjectsTaskList
                statusFilter={statusFilter}
                statuses={statuses}
                onToggleProject={onToggleProject}
                expandedProjects={expandedProjects}
                ganttData={ganttData}
                isLoading={ganttLoading || (ganttFetching && ganttApiData?.project?.id !== expandedProjectId)}
                error={ganttError}
                sortBy={apiSort.sortBy}
                sortOrder={apiSort.sortOrder}
                prioritySort={sortBy === "High" || sortBy === "Medium" || sortBy === "Low" ? sortBy : undefined}
              />
            </div>
          
          {isGanttSidebarOpen && (
            <div 
              className="absolute inset-0 bg-black/20 z-10 xl:hidden animate-in fade-in duration-200"
              onClick={() => setIsGanttSidebarOpen(false)}
            />
          )}

          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              ganttData={expandedProjectDetails}
              scrollToToday={ganttScrollToToday}
              viewMode={ganttViewMode}
              onUpdateTaskDuration={onUpdateTaskDuration}
              onUpdateLabelEvent={onUpdateLabelEvent}
              onDeleteLabelEvent={onDeleteLabelEvent}
              isLoading={ganttLoading || (ganttFetching && ganttApiData?.project?.id !== expandedProjectId)}
              error={ganttError}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
