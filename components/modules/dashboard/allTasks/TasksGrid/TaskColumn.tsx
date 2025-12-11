"use client";
import React, { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { FiPlus } from "react-icons/fi";
import { Status, Task } from "./TaskBoard";
import CreateTaskModal from "../../../../shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "../../../../shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskCard from "./TaskCard";
import { getColorClasses } from "@/components/shared/getColorUtilityClasses";

interface TaskColumnProps {
  status: Status;
  tasks: Task[];
  borderColor: string;
}

const TaskColumn: React.FC<TaskColumnProps> = ({
  status,
  tasks,
  borderColor,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { setNodeRef } = useDroppable({
    id: status.name,
  });

  const colorClasses = getColorClasses(status.color);

  return (
    <div
      ref={setNodeRef}
      className={`w-80 p-4 bg-white rounded-lg shadow-md border-t-2 ${borderColor} shrink-0`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div
          className={`flex items-center gap-1 border ${colorClasses.border} rounded-full ${colorClasses.bg} px-3 py-1`}
        >
          <div
            className={`w-3 h-3 rounded-full border-2 ${colorClasses.border} ${colorClasses.bg}`}
          >
            <div className={`w-full h-full rounded-full ${colorClasses.dot}`} />
          </div>
          <span
            className={`font-medium ${colorClasses.text} flex items-center gap-3`}
          >
            {status.name}
            <span
              className={`text-gray-500 rounded-full w-5 h-5 text-xs flex items-center justify-center ${colorClasses.lengthbg}`}
            >
              {tasks.length}
            </span>
          </span>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <FiPlus className="w-4 h-4 text-[#2563eb]" />
        </button>
      </div>

      {/* tasks */}
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} status={status} />
        ))}
      </div>

      {/* Modal for md and larger screens */}
      <div className="hidden md:block">
        <CreateTaskModal
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>

      {/* Drawer for sm and xs screens */}
      <div className="block md:hidden">
        <CreateTaskDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>
    </div>
  );
};

export default TaskColumn;
