// import EmptyTaskState from "./EmptyTaskState";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";

interface TaskContentProps {
  activeView: string;
  onCreateTask: () => void;
}

const TaskContent = ({ activeView }: TaskContentProps) => {
  // const tasks: any[] = [];

  // if (activeView === "list") {
  //   if (tasks.length === 0) {
  //     return <EmptyTaskState onCreateTask={onCreateTask} />;
  //   }
  //   return (
  //     <div>
  //       <p className="text-gray-600">Task list view will be implemented here</p>
  //     </div>
  //   );
  // }

  if (activeView === "list") {
    return (
      <div className="bg-white rounded-lg w-full h-full ">
        <TaskTableList />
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

  return (
    <div className="p-4">
      <p className="text-gray-600">Tasks will be shown in {activeView} view</p>
    </div>
  );
};

export default TaskContent;
