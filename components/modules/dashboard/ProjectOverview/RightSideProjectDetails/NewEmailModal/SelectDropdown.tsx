"use client";
import React, { useState } from "react";
import { FaCaretDown, FaPlus, FaSearch } from "react-icons/fa";
import ProjectSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Project";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Tasks";
import ReminderSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Reminder";
import Image from "next/image";

interface SelectDropdownProps {
  type: "project" | "task" | "reminder";
  value: string;
  onChange: (value: string) => void;
}

const SelectDropdown: React.FC<SelectDropdownProps> = ({
  type,
  value,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const getIcon = () => {
    switch (type) {
      case "project":
        return <ProjectSVGComponent color={"#3b82f6"} />;
      case "task":
        return <TaskSVGComponent color={"#3b82f6"} />;
      case "reminder":
        return <ReminderSVGComponent color={"#3b82f6"} />;
    }
  };

  const getPlaceholder = () => {
    switch (type) {
      case "project":
        return "Select Project";
      case "task":
        return "Select Task";
      case "reminder":
        return "Set reminder after";
    }
  };

  const getOptions = () => {
    switch (type) {
      case "project":
        return [
          {
            id: "1",
            name: "Project1",
            icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
          },
        ];
      case "task":
        return [
          { id: "1", name: "1st task created", color: "#a3e634" },
          { id: "2", name: "2nd task created", color: "#a3e634" },
          { id: "3", name: "3rd task created", color: "#fbbf24" },
        ];
      case "reminder":
        return Array.from({ length: 6 }, (_, i) => ({
          id: `${i + 1}`,
          name: `${i + 1} day`,
        }));
    }
  };

  const selectedOption = getOptions()?.find((opt) => opt.id === value);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-[275px] h-[52px] p-3.5 rounded-lg border border-gray-200 flex items-center justify-between bg-white hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          <span className="">{getIcon()}</span>
          <span className="text-gray-700">
            {selectedOption ? selectedOption.name : getPlaceholder()}
          </span>
        </div>
        <FaCaretDown className="w-4 h-4 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 w-[275px] shadow-md p-3.5 rounded-lg border border-gray-200 bg-white z-10">
          {type !== "reminder" && (
            <>
              <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-3">
                <FaPlus className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-700">
                  New {type === "project" ? "Project" : "Task"}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <FaSearch className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${type} here...`}
                  className="flex-1 text-sm outline-none"
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            {getOptions()?.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded hover:bg-gray-50 ${
                  value === option.id ? "bg-blue-100" : ""
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    {type === "project" && "icon" in option && (
                      <Image
                        src={option.icon}
                        alt=""
                        width={24}
                        height={24}
                        className="w-6 h-6"
                      />
                    )}
                    {type === "task" && "color" in option && (
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: option.color }}
                      />
                    )}
                    <span className="text-sm">{option.name}</span>
                  </div>

                  {/* Radio Button */}
                  <div
                    className={`w-4 h-4 rounded-full border-2 ${
                      value === option.id
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    {value === option.id && (
                      <div className="w-full h-full rounded-full bg-blue-600"></div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectDropdown;
