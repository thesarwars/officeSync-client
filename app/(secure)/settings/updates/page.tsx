"use client";
import React, { useState } from "react";
import { MdOutlineDelete } from "react-icons/md";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image from "next/image";
import rgbIcon from "@/public/assets/settings/rgb.png";
import DragDropList from "@/components/shared/DragDropList";

interface Update {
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

const UpdatePage = () => {
  const initialUpdates: Update[] = [
    { id: 2, name: "Brainstorm", color: "bg-purple-500", order: 1 },
    { id: 3, name: "To-do", color: "bg-lime-500", order: 2 },
    { id: 4, name: "In Progress", color: "bg-yellow-500", order: 3 },
  ];

  const [updates, setUpdates] = useState<Update[]>(initialUpdates);
  const [originalUpdates, setOriginalUpdates] =
    useState<Update[]>(initialUpdates);
  const [searchQuery, setSearchQuery] = useState("");
  const [newUpdateName, setNewUpdateName] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [isColorDropdownOpen, setIsColorDropdownOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleAddUpdate = () => {
    if (newUpdateName.trim()) {
      const newUpdate: Update = {
        id: Date.now() + Math.random(),
        name: newUpdateName,
        color: selectedColor,
        order: updates.length + 1,
      };
      setUpdates([...updates, newUpdate]);
      setNewUpdateName("");
      setSelectedColor("bg-green-500");
      setHasChanges(true);
    }
  };

  const handleClearInput = () => {
    setNewUpdateName("");
    setSelectedColor("");
  };

  const handleDeleteUpdate = (id: number) => {
    const filteredUpdates = updates.filter((update) => update.id !== id);
    const reorderedUpdates = filteredUpdates.map((update, index) => ({
      ...update,
      order: index + 1,
    }));
    setUpdates(reorderedUpdates);
    setHasChanges(true);
  };

  const handleReorder = (reorderedUpdates: Update[]) => {
    setUpdates(reorderedUpdates);
    setHasChanges(true);
  };

  const handleSave = async () => {
    console.log("Saving updates with new order:", updates);
    setOriginalUpdates([...updates]);
    setHasChanges(false);
  };

  const handleCancel = () => {
    setUpdates([...originalUpdates]);
    setHasChanges(false);
  };

  const filteredUpdates = updates.filter((update) =>
    update.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUpdateItem = (update: Update) => (
    <>
      {/* Color Ball */}
      <div className={`w-6 h-6 rounded-full ${update.color}`}></div>

      {/* Update Name */}
      <span className="font-normal text-gray-900 flex-1">{update.name}</span>

      {/* Delete Button */}
      <button
        onClick={() => handleDeleteUpdate(update.id)}
        className="text-red-500 hover:text-red-700 transition-colors"
      >
        <MdOutlineDelete size={20} />
      </button>
    </>
  );

  return (
    <div className="flex flex-col px-6 pt-6 pb-24">
      <h1 className="text-[20px] font-medium text-gray-950 mb-6">Updates</h1>

      {/* Search and New Updates Button Row */}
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
          onClick={handleAddUpdate}
          className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
        >
          <LuPlus size={18} />
          <span className="text-sm font-medium">New Updates</span>
        </button>
      </div>

      {/* Updates Cards Container */}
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
              placeholder="Enter Updates Name"
              value={newUpdateName}
              onChange={(e) => setNewUpdateName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddUpdate();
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

        {/* Existing Update Cards with Drag & Drop */}
        <DragDropList
          items={filteredUpdates}
          onReorder={handleReorder}
          renderItem={renderUpdateItem}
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

export default UpdatePage;
