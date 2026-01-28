import TasksTable from "../commonComponent/TasksTableLists";
import { TaskStatus } from "@/types/tasks/Tasks";

interface TaskTableListProps {
  statuses: TaskStatus[];
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
}

const TaskTableList: React.FC<TaskTableListProps> = ({ 
  statuses, 
  projectId, 
  sortBy, 
  sortOrder, 
  priorityFilter 
}) => {
  return (
    <TasksTable 
      statuses={statuses} 
      projectId={projectId}
      sortBy={sortBy}
      sortOrder={sortOrder}
      priorityFilter={priorityFilter}
    />
  );
};

export default TaskTableList;
