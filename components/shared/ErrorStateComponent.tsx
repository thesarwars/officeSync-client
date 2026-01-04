"use client";
import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateComponentProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

const ErrorStateComponent: React.FC<ErrorStateComponentProps> = ({
  message = "Something went wrong. Please try again later.",
  onRetry,
  className = "h-64",
}) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 text-center p-6 ${className}`}>
      <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="w-6 h-6 text-red-600" />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-medium text-gray-950">Oops!</h3>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorStateComponent;
