"use client";
import React, { useState } from "react";
import { MdOutlineDelete } from "react-icons/md";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image from "next/image";
import rgbIcon from "@/public/assets/settings/rgb.png";
import DragDropList from "@/components/shared/DragDropList";
interface Status {
  id: number;
  name: string;
  color: string;
  order: number;
}

const colorOptions = [
  { value: "bg-green-500", label: "Green" },
  { value: "bg-yellow-500", label: "Yellow" },
  { value: "bg-purple-500", label: "Purple" },
  { value: "bg-red-500", label: "Red" },
  { value: "bg-cyan-500", label: "Cyan" },
  { value: "bg-amber-500", label: "Amber" },
  { value: "bg-lime-500", label: "Lime" },
  { value: "bg-fuchsia-500", label: "Fuchsia" },
];

const StatusPage = () => {
  const initialStatuses: Status[] = [
    { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
    { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
    { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
    { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
    { id: 5, name: "Done", color: "bg-green-500", order: 5 },
    { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
  ];

  const [statuses, setStatuses] = useState<Status[]>(initialStatuses);
  const [originalStatuses, setOriginalStatuses] =
    useState<Status[]>(initialStatuses);
  const [searchQuery, setSearchQuery] = useState("");
  const [newStatusName, setNewStatusName] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [isColorDropdownOpen, setIsColorDropdownOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleAddStatus = () => {
    if (newStatusName.trim() && selectedColor) {
      const newStatus: Status = {
        id: Date.now(),
        name: newStatusName,
        color: selectedColor,
        order: statuses.length + 1,
      };
      setStatuses([...statuses, newStatus]);
      setNewStatusName("");
      setSelectedColor("bg-green-500");
      setHasChanges(true);
    }
  };

  const handleClearInput = () => {
    setNewStatusName("");
    setSelectedColor("");
  };

  const handleDelete = (id: number) => {
    const filteredStatuses = statuses.filter((status) => status.id !== id);
    const reorderedStatuses = filteredStatuses.map((status, index) => ({
      ...status,
      order: index + 1,
    }));
    setStatuses(reorderedStatuses);
    setHasChanges(true);
  };

  const handleReorder = (reorderedStatuses: Status[]) => {
    setStatuses(reorderedStatuses);
    setHasChanges(true);
  };

  const handleSave = async () => {
    console.log("Saving statuses with new order:", statuses);
    setOriginalStatuses([...statuses]);
    setHasChanges(false);
  };

  const handleCancel = () => {
    setStatuses([...originalStatuses]);
    setHasChanges(false);
  };

  const filteredStatuses = statuses.filter((status) =>
    status.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStatusItem = (status: Status) => (
    <>
      {/* Color Dot */}
      <div className={`w-6 h-6 rounded-full ${status.color}`}></div>

      {/* Status Name */}
      <span className="text-gray-900 font-normal flex-1">{status.name}</span>

      {/* Delete Button */}
      <button
        onClick={() => handleDelete(status.id)}
        className="text-red-500 hover:text-red-700 transition-colors"
      >
        <MdOutlineDelete size={20} />
      </button>
    </>
  );

  return (
    <div className="flex flex-col px-6 pt-6 pb-24">
      <h1 className="text-[20px] font-medium text-gray-950 mb-6">Status</h1>

      {/* Search and New Status Button Row */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative w-[320px] h-10">
          <LuSearch
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Filter by Name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <button
          onClick={handleAddStatus}
          className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
        >
          <LuPlus size={18} />
          <span className="text-sm font-medium">New Status</span>
        </button>
      </div>

      {/* Status Cards Container */}
      <div className="w-[497px] flex flex-col gap-2 mb-6">
        {/* Input Card - Always at the top */}
        <div className="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            {/* Selected Color Indicator */}
            {selectedColor && (
              <div className={`w-6 h-6 rounded-full ${selectedColor} `}></div>
            )}

            {/* RGB Icon with Color Picker */}
            <div className="relative flex items-center">
              <button
                onClick={() => setIsColorDropdownOpen(!isColorDropdownOpen)}
              >
                <Image
                  src={rgbIcon}
                  alt="RGB Icon"
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                />
              </button>

              {isColorDropdownOpen && (
                <div className="absolute top-8 left-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-32">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => {
                        setSelectedColor(color.value);
                        setIsColorDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
                    >
                      <div
                        className={`w-4 h-4 rounded-full ${color.value}`}
                      ></div>
                      <span className="text-sm">{color.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input Field */}
            <input
              type="text"
              placeholder="Enter Status Name"
              value={newStatusName}
              onChange={(e) => setNewStatusName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddStatus();
                }
              }}
              className="flex-1 font-normal text-gray-400 placeholder:text-gray-400 bg-transparent border-none outline-none"
            />
          </div>

          {/* Clear Input Button */}
          <button
            onClick={handleClearInput}
            className="text-red-500 hover:text-red-700 transition-colors flex items-center justify-center"
          >
            <MdOutlineDelete size={20} />
          </button>
        </div>

        {/* Existing Status Cards with Drag & Drop */}
        <DragDropList
          items={filteredStatuses}
          onReorder={handleReorder}
          renderItem={renderStatusItem}
          className="gap-2"
          itemClassName="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 justify-between"
        />
      </div>

      {/* Cancel and Save Buttons */}
      <div className="flex items-center justify-between gap-3 w-[497px]">
        <button
          onClick={handleCancel}
          className="w-[70px] h-10 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center justify-center"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!hasChanges}
          className={`w-[70px] h-10 rounded-lg text-white transition-colors flex items-center justify-center ${
            hasChanges
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default StatusPage;
