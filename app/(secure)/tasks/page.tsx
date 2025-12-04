"use client";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import TaskContent from "@/components/modules/dashboard/allTasks/TaskContent";
import TaskHeader from "@/components/modules/dashboard/allTasks/TaskHeader";
import TaskToolbar from "@/components/modules/dashboard/allTasks/TaskToolbar";
import { useState } from "react";

const TasksPage = () => {
  const [activeView, setActiveView] = useState("list");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCreateTask = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleFilter = () => {
    console.log("Filter clicked");
  };

  const handleSort = () => {
    console.log("Sort clicked");
  };

  const handleShare = () => {
    console.log("Share clicked");
  };

  return (
    <div className="flex flex-col h-full px-6 bg-gray-50">
      <TaskHeader onCreateTask={handleCreateTask} />

      <TaskToolbar
        activeView={activeView}
        onViewChange={setActiveView}
        onFilter={handleFilter}
        onSort={handleSort}
        onShare={handleShare}
      />

      <div className="w-full h-full">
        <TaskContent activeView={activeView} onCreateTask={handleCreateTask} />
      </div>

      <CreateTaskModal isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default TasksPage;
