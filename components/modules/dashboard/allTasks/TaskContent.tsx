import { useState } from "react";
import GanttTaskList from "./gantt/GanttTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";
import { tasksData } from "./gantt/tasksData";

interface TaskContentProps {
  activeView: string;
  onCreateTask: () => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
}

interface SelectedTask {
  taskId: number;
}

const TaskContent = ({ activeView, ganttScrollToToday = false, ganttViewMode = "daily" }: TaskContentProps) => {
  const [expandedTasks, setExpandedTasks] = useState<number[]>([]);
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);

  // Sync expanded state between task list and view
  const handleTaskExpand = (taskIds: number[]) => {
    setExpandedTasks(taskIds);
  };

  // Handle task selection
  const handleTaskSelect = (taskId: number) => {
    if (selectedTask?.taskId === taskId) {
      // Deselect if clicking the same task
      setSelectedTask(null);
    } else {
      // Select new task
      setSelectedTask({ taskId });
    }
  };

  if (activeView === "list") {
    return (
      <div className="bg-white rounded-lg w-full overflow-x-auto h-full py-4 ">
        <div className="min-w-[850px]">
          <TaskTableList />
        </div>
      </div>
    );
  }

  if (activeView === "grid") {
    return (
      <div className="py-4">
        <TaskBoard />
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
              <GanttTaskList
                tasks={tasksData}
                onExpandChange={handleTaskExpand}
                expandedTasks={expandedTasks}
                selectedTask={selectedTask}
                onTaskSelect={handleTaskSelect}
              />
            </div>

            {/* Gantt View */}
            <div className="overflow-hidden">
              <GanttView
                tasks={tasksData}
                expandedTasks={expandedTasks}
                scrollToToday={ganttScrollToToday}
                viewMode={ganttViewMode}
                selectedStandaloneTask={selectedTask}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <p className="text-gray-600">Tasks will be shown in {activeView} view</p>
    </div>
  );
};

export default TaskContent;
