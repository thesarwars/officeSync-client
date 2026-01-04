import TasksTable from "../commonComponent/TasksTableLists";
import { Task, TaskStatus } from "@/types/tasks/Tasks";

interface TaskTableListProps {
  tasks: Task[];
  statuses: TaskStatus[];
}

const TaskTableList: React.FC<TaskTableListProps> = ({ tasks }) => {
  return <TasksTable data={tasks} />;
};

export default TaskTableList;
