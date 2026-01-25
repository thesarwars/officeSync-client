"use client";
import React, { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { FiPlus } from "react-icons/fi";
import { Task, TaskStatus } from "@/types/tasks/Tasks";
import CreateTaskModal from "../../../../shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "../../../../shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskCard from "./TaskCard";

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  style?: React.CSSProperties;
}

const TaskColumn: React.FC<TaskColumnProps> = ({
  status,
  tasks,
  style,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { setNodeRef } = useDroppable({
    id: status.id,
  });

  return (
    <div
      ref={setNodeRef}
      className="w-80 p-4 bg-white rounded-lg shadow-md border-t-2 shrink-0 h-full flex flex-col"
      style={style}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div
          className="flex items-center gap-2 px-3 py-1 rounded-full border shrink-0"
          style={{ backgroundColor: `${status?.color}15`, borderColor: `${status?.color}30` }}
        >
          <div
            className="w-3 h-3 rounded-full border-2"
            style={{ backgroundColor: status?.color, borderColor: `${status?.color}30` }}
          >
            <div className="w-full h-full rounded-full" style={{ backgroundColor: status?.color }} />
          </div>
          <span
            className="text-sm font-semibold flex items-center gap-2"
            style={{ color: status?.color }}
          >
            {status?.name}
            <span
              className="text-white rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold"
              style={{ backgroundColor: status?.color }}
            >
              {tasks?.length}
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
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-200">
        {tasks?.map((task) => (
          <TaskCard key={task?.id} task={task} status={status} />
        ))}
      </div>

      {/* Modal for md and larger screens */}
      {isDrawerOpen && (
        <div className="hidden md:block">
          <CreateTaskModal
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            initialStatusId={status?.id}
          />
        </div>
      )}

      {/* Drawer for sm and xs screens */}
      {isDrawerOpen && (
        <div className="block md:hidden">
          <CreateTaskDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            initialStatusId={status?.id}
          />
        </div>
      )}
    </div>
  );
};

export default TaskColumn;
