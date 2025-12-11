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
      <div className="px-3 sm:px-4 md:px-5 pt-3 sm:pt-4 pb-2 sm:pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onToggle}>
          {isOpen ? (
            <FaCaretDown className="text-gray-600 w-4 h-4" />
          ) : (
            <FaCaretRight className="text-gray-600 w-4 h-4" />
          )}
          <p className="text-gray-950 font-medium text-sm sm:text-base">Subtask</p>
        </div>
        <FiPlus
          className="text-gray-600 cursor-pointer hover:text-gray-900 w-4 h-4 sm:w-5 sm:h-5"
          onClick={onNewSubtask}
        />
      </div>

      {isOpen && <SubtaskList subtasks={subtasks} />}
    </div>
  );
};

export default SubtaskSection;
