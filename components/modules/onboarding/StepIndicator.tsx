import React from "react";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps,
}) => {
  return (
    <div
      className="flex gap-1.5 sm:gap-2"
      role="group"
      aria-label={`Step ${currentStep + 1} of ${totalSteps}`}
    >
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div
          key={index}
          role="presentation"
          aria-hidden="true"
          className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-colors ${index === currentStep ? "bg-gray-800" : "bg-gray-200"
            }`}
        />
      ))}
    </div>
  );
};

export default StepIndicator;
