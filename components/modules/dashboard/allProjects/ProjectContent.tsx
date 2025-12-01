import { useState } from "react";
import GanttTaskList from "./gantt/GanttTaskList";
import GanttView from "./gantt/GanttView";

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
      <div className="bg-white rounded-lg xl:w-full w-[850px] overflow-auto h-full py-4">
        <ProjectListTable />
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
      <div className="grid lg:grid-cols-[280px_1fr] xl:grid-cols-[340px_1fr] h-[650px] bg-white rounded-lg shadow-sm overflow-hidden">
        <GanttTaskList
          projects={projectsData}
          onExpandChange={handleProjectExpand}
          expandedProjects={expandedProjects}
          selectedTask={selectedTask}
          onTaskSelect={handleTaskSelect}
        />
        <GanttView
          projects={projectsData}
          expandedProjects={expandedProjects}
          scrollToToday={ganttScrollToToday}
          viewMode={ganttViewMode}
          selectedTask={selectedTask}
        />
      </div>
    );
  }

  return null;
};

export default ProjectContent;