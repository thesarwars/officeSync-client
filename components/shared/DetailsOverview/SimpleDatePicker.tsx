import React, { useState, useRef, useEffect } from "react";
import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface SimpleDatePickerProps {
  value: string | null;
  onDateChange: (date: string) => void;
  placeholder: string;
  className?: string;
  iconColor?: string;
  isLoading?: boolean;
}

const SimpleDatePicker = ({
  value,
  onDateChange,
  placeholder,
  className = "",
  iconColor = "",
  isLoading = false,
}: SimpleDatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(true);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    if (newDate) {
      onDateChange(newDate);
    }
    setIsOpen(false);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatForInput = (dateString: string | null) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  useEffect(() => {
    if (isOpen) {
      // Trigger native browser picker reactive to state change
      dateInputRef.current?.showPicker?.();

      const handleClickOutside = () => setIsOpen(false);
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleButtonClick}
        disabled={isLoading}
        className="flex items-center gap-1 hover:bg-gray-50 rounded px-2 py-1 disabled:opacity-50"
      >
        {isLoading ? (
          <LoadingSpinner className="h-4 w-4" iconClassName="w-3.5 h-3.5 text-blue-600" />
        ) : (
          <CalenderDateSVGComponent color={iconColor || "#2563eb"} />
        )}
        <span className={`whitespace-nowrap ${value ? "text-gray-900" : "text-gray-600"}`}>
          {value ? formatDate(value) : placeholder}
        </span>
      </button>

      <input
        ref={dateInputRef}
        type="date"
        value={formatForInput(value)}
        onChange={handleDateChange}
        className="absolute opacity-0 pointer-events-none"
        tabIndex={-1}
      />
    </div>
  );
};

export default SimpleDatePicker;
