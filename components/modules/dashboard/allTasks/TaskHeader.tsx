/* eslint-disable @typescript-eslint/no-explicit-any */

import { LuPlus } from "react-icons/lu";
import { useRole } from "@/hooks/useRole";

const TaskHeader = ({ onCreateTask, taskIdFromUrl }: any) => {
  const { canWrite } = useRole();
  return (
    <div className="flex flex-row items-start sm:items-center justify-between gap-3 mb-6 pt-6 lg:pt-0">
      <div className="flex items-center gap-2 flex-wrap">
        <h1 className="text-xl font-medium text-gray-950">Tasks</h1>
        <p className="text-gray-900 text-sm bg-gray-100 px-3 py-2 rounded-lg">
          All Tasks
        </p>
      </div>
      <div>
        {/* Guests are read-only — no create affordance (backend also enforces). */}
        {canWrite && !taskIdFromUrl && (
          <button
            onClick={onCreateTask}
            className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <LuPlus className="w-5 h-5" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        )}
      </div>
    </div>
  );
};
export default TaskHeader;
