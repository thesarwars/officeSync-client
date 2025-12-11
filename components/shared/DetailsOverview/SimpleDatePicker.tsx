import React, { useState, useRef, useEffect } from "react";
import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";

interface SimpleDatePickerProps {
  value: string | null;
  onDateChange: (date: string) => void;
  placeholder: string;
  className?: string;
  iconColor?: string;
}

const SimpleDatePicker: React.FC<SimpleDatePickerProps> = ({
  value,
  onDateChange,
  placeholder,
  className = "",
  iconColor = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(true);
    setTimeout(() => {
      dateInputRef.current?.showPicker?.();
    }, 0);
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

  useEffect(() => {
    const handleClickOutside = () => setIsOpen(false);
    if (isOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleButtonClick}
        className="flex items-center gap-1 hover:bg-gray-50 rounded px-2 py-1"
      >
        <CalenderDateSVGComponent color={iconColor || "#2563eb"} />
        <span className={`whitespace-nowrap ${value ? "text-gray-900" : "text-gray-600"}`}>
          {value ? formatDate(value) : placeholder}
        </span>
      </button>

      <input
        ref={dateInputRef}
        type="date"
        value={value || ""}
        onChange={handleDateChange}
        className="absolute opacity-0 pointer-events-none"
        tabIndex={-1}
      />
    </div>
  );
};

export default SimpleDatePicker;
