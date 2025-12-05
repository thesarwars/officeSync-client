import { useState } from "react";
import GanttProjectsTaskList from "./gantt/GanttProjectsTaskList";
import GanttView from "@/components/shared/gantt/GanttView";

import ProjectListTable from "./ProjectListTable";
import ProjectBoard from "./ProjectBoard";
import { projectsData } from "./gantt/ganttData";

interface ProjectContentProps {
  activeView: string;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
}

interface SelectedTask {
  projectId: number;
  taskIndex: number;
}

const ProjectContent = ({
  activeView,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
}: ProjectContentProps) => {
  const [expandedProjects, setExpandedProjects] = useState<number[]>([]);
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);

  // Sync expanded state between task list and view
  const handleProjectExpand = (projectIds: number[]) => {
    setExpandedProjects(projectIds);
  };

  // Handle task selection
  const handleTaskSelect = (projectId: number, taskIndex: number) => {
    if (
      selectedTask?.projectId === projectId &&
      selectedTask?.taskIndex === taskIndex
    ) {
      // Deselect if clicking the same task
      setSelectedTask(null);
    } else {
      // Select new task
      setSelectedTask({ projectId, taskIndex });
    }
  };

  if (activeView === "list") {
    return (
      <div className="bg-white rounded-lg w-full overflow-x-auto h-full py-4">
        <div className="min-w-[850px]">
          <ProjectListTable />
        </div>
      </div>
    );
  }

  // Show ProjectBoard when activeView is "grid"
  if (activeView === "grid") {
    return (
      <div className="py-4">
        <ProjectBoard />
      </div>
    );
  }

  if (activeView === "gantt") {
    return (
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* Horizontal scroll container for entire Gantt chart */}
        <div className="overflow-x-auto h-[650px]">
          <div className="grid grid-cols-[280px_1fr] xl:grid-cols-[340px_1fr] h-full min-w-max">
            {/* Task List - Always visible */}
            <div className="overflow-hidden border-r border-gray-200">
              <GanttProjectsTaskList
                projects={projectsData}
                onExpandChange={handleProjectExpand}
                expandedProjects={expandedProjects}
                selectedTask={selectedTask}
                onTaskSelect={handleTaskSelect}
              />
            </div>

            {/* Gantt View */}
            <div className="overflow-hidden">
              <GanttView
                projects={projectsData}
                expandedProjects={expandedProjects}
                scrollToToday={ganttScrollToToday}
                viewMode={ganttViewMode}
                selectedTask={selectedTask}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default ProjectContent;