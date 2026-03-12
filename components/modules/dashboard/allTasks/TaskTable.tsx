
import { TaskStatus } from "@/types/tasks/Tasks";
import TasksTableLists from "../commonComponent/TasksTableLists";

interface TaskTableListProps {
  statuses: TaskStatus[];
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  isLoading?: boolean;
}

const TaskTable = ({ 
  statuses, 
  projectId, 
  sortBy, 
  sortOrder, 
  priorityFilter,
  isLoading
}:TaskTableListProps) => {
  return (
    <TasksTableLists 
      statuses={statuses} 
      projectId={projectId}
      sortBy={sortBy}
      sortOrder={sortOrder}
      priorityFilter={priorityFilter}
      isLoading={isLoading}
    />
  );
};

export default TaskTable;
