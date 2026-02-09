import React, { useState, useRef, useEffect } from "react";

interface TaskStatus {
  id: number;
  name: string;
  color: string;
  order: number;
}

interface TaskStatusDropdownProps {
  value: string;
  statuses: TaskStatus[];
  onSelect: (value: string) => void;
}

const TaskStatusDropdown: React.FC<TaskStatusDropdownProps> = ({
  value,
  statuses,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const currentStatus = statuses?.find(s => s.name.toLowerCase().replace(/[^a-z]/g, '') === value);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="py-1 text-sm font-medium flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
      >
        <span className={`w-3 h-3 ${currentStatus?.color || 'bg-gray-400'} rounded-full`}></span>
        {currentStatus?.name || "Select Status"}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-[#f6f6f6] border border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px]">
          {statuses?.map((status) => (
            <div
              key={status?.id}
              onClick={() => {
                onSelect(status?.name.toLowerCase().replace(/[^a-z]/g, ''));
                setIsOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer first:rounded-t-lg last:rounded-b-lg"
            >
              <span className={`w-3 h-3 ${status?.color} rounded-full`}></span>
              {status?.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskStatusDropdown;
