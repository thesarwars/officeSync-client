"use client";
import React from "react";
import { FolderOpen } from "lucide-react";

interface EmptyStateComponentProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const EmptyStateComponent: React.FC<EmptyStateComponentProps> = ({
  title = "No data found",
  message = "There are no items to display at the moment.",
  icon,
  action,
  className = "h-96",
}) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-6 text-center p-8 ${className}`}>
      <div className="w-20 h-20 flex items-center justify-center rounded-full bg-gray-50 text-gray-400">
        {icon || <FolderOpen className="w-10 h-10" />}
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-500 max-w-sm mx-auto">{message}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyStateComponent;
