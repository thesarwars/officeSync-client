
import { TaskStatus } from "@/types/tasks/Tasks";
import TasksTableLists from "../commonComponent/TasksTableLists";

interface TaskTableListProps {
  statuses: TaskStatus[];
  projectId?: string;
  parentTaskId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  isLoading?: boolean;
}

const TaskTable = ({ 
  statuses, 
  projectId, 
  parentTaskId,
  sortBy, 
  sortOrder, 
  priorityFilter,
  isLoading
}:TaskTableListProps) => {
  return (
    <TasksTableLists 
      statuses={statuses} 
      projectId={projectId}
      parentTaskId={parentTaskId}
      sortBy={sortBy}
      sortOrder={sortOrder}
      priorityFilter={priorityFilter}
      isLoading={isLoading}
    />
  );
};

export default TaskTable;
