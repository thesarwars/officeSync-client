import React from "react";
import { ImSpinner2 } from "react-icons/im";

interface LoadingSpinnerProps {
  className?: string;
  iconClassName?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  className = "h-64",
  iconClassName = "w-8 h-8 text-blue-600",
}) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <ImSpinner2 className={`animate-spin ${iconClassName}`} />
    </div>
  );
};
