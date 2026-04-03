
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
  deletedOnly?: boolean;
}

const TaskTable = ({ 
  statuses, 
  projectId, 
  parentTaskId,
  sortBy, 
  sortOrder, 
  priorityFilter,
  isLoading,
  deletedOnly,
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
      deletedOnly={deletedOnly}
    />
  );
};

export default TaskTable;
