/* eslint-disable @typescript-eslint/no-explicit-any */
import EmptyTaskState from "./EmptyTaskState";

interface TaskContentProps {
  activeView: string;
  onCreateTask: () => void;
}

const TaskContent = ({ activeView, onCreateTask }: TaskContentProps) => {
  const tasks: any[] = [];

  if (tasks.length === 0) {
    return <EmptyTaskState onCreateTask={onCreateTask} />;
  }

  if (activeView === "list") {
    return (
      <div className="p-4">
        <p className="text-gray-600">Task list view will be implemented here</p>
      </div>
    );
  }

  if (activeView === "grid") {
    return (
      <div className="p-4">
        <p className="text-gray-600">Task grid view will be implemented here</p>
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
