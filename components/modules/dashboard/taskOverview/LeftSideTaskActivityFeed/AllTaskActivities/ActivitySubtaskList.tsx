import { SubtaskListProps } from "@/types/subtask/Subtask";
import SubtaskItem from "./ActivitySubtaskItem";

const SubtaskList: React.FC<SubtaskListProps> = ({ subtasks }) => {
  return (
    <div className="border-t border-gray-200 ">
      {subtasks.map((task) => (
        <SubtaskItem key={task.id} task={task} />
      ))}
    </div>
  );
};

export default SubtaskList;
