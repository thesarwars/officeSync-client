import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import TaskDetailsComponent from "./TaskDetailsComponent";
import { Task } from "@/types/tasks/Tasks";

interface TaskDetailsSectionProps {
  task: Task;
}

const TaskDetailsSection: React.FC<TaskDetailsSectionProps> = ({ task }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <span className="font-semibold text-gray-900">Task Details</span>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>
      {isOpen && <TaskDetailsComponent task={task} />}
    </div>
  );
};

export default TaskDetailsSection;
