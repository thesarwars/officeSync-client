import { SubtaskSectionProps } from "@/types/subtask/Subtask";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";
import { FiPlus } from "react-icons/fi";
import SubtaskList from "./ActivitySubtaskList";

const SubtaskSection: React.FC<SubtaskSectionProps> = ({
  isOpen,
  onToggle,
  onNewSubtask,
  subtasks,
}) => {
  return (
    <div>
      <div className="px-5 pt-4 pb-3 flex items-center justify-between cursor-pointer">
        <div className="flex items-center gap-2" onClick={onToggle}>
          {isOpen ? (
            <FaCaretDown className="text-gray-600" />
          ) : (
            <FaCaretRight className="text-gray-600" />
          )}
          <p className="text-gray-950 font-medium text-[16px]">Subtask</p>
        </div>
        <FiPlus
          className="text-gray-600 cursor-pointer hover:text-gray-900"
          onClick={onNewSubtask}
        />
      </div>

      {isOpen && <SubtaskList subtasks={subtasks} />}
    </div>
  );
};

export default SubtaskSection;
