import React from "react";
import { BillingCycle } from "./types";

interface BillingCycleToggleProps {
  value: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}

const OPTIONS: { value: BillingCycle; label: string; hint?: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly", hint: "Save 15%" },
];

const BillingCycleToggle = ({ value, onChange }: BillingCycleToggleProps) => {
  return (
    <div
      role="tablist"
      aria-label="Billing cycle"
      className="inline-flex items-center p-1 bg-gray-100 rounded-full shrink-0"
    >
      {OPTIONS.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors cursor-pointer ${
              isActive
                ? "bg-white text-gray-950 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {option.label}
            {option.hint && (
              <span className="ml-1.5 text-[11px] font-semibold text-green-600">
                {option.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default BillingCycleToggle;
