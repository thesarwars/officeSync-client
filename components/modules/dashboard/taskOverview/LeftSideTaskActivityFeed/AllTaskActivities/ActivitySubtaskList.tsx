import { SubtaskListProps } from "@/types/subtask/Subtask";
import SubtaskItem from "./ActivitySubtaskItem";

const SubtaskList: React.FC<SubtaskListProps> = ({ subtasks }) => {
 
  return (
    <div className="border-t border-gray-200 overflow-x-auto">
      <div className="min-w-[600px]">
        {subtasks?.map((task) => (
          <SubtaskItem key={task?.id} task={task} />
        ))}
      </div>
    </div>
  );
};

export default SubtaskList;
