/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { LuPlus } from "react-icons/lu";

const TaskHeader = ({ onCreateTask }: any) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-medium text-gray-950">Tasks</h1>
        <p className="text-gray-900 text-sm bg-gray-100 px-3 py-2 rounded-lg">
          All Tasks
        </p>
      </div>
      <button
        onClick={onCreateTask}
        className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
      >
        <LuPlus className="w-5 h-5" />
        <span>New Task</span>
      </button>
    </div>
  );
};
export default TaskHeader;
