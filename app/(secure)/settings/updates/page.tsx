"use client";
import React, { useState } from "react";
import { RxDragHandleDots2 } from "react-icons/rx";
import { MdOutlineDelete } from "react-icons/md";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image from "next/image";
import trendingUp from "@/public/assets/settings/updatesIcon/trendingUp.png";
import brainStorm from "@/public/assets/settings/updatesIcon/brainstorm.png";
import todo from "@/public/assets/settings/updatesIcon/todo.png";
import inProgress from "@/public/assets/settings/updatesIcon/in-progress.png";

const UpdatePage = () => {
  const [updates, setUpdates] = useState([
    { id: 2, name: "Brainstorm", icon: brainStorm },
    { id: 3, name: "To-do", icon: todo },
    { id: 4, name: "In Progress", icon: inProgress },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [newUpdateName, setNewUpdateName] = useState("");

  const handleAddUpdate = () => {
    if (newUpdateName.trim()) {
      const newUpdate = {
        id: Date.now(),
        name: newUpdateName,
        icon: trendingUp, // Default icon for new updates
      };
      setUpdates([...updates, newUpdate]);
      setNewUpdateName(""); // Clear input after adding
    }
  };

  const handleClearInput = () => {
    setNewUpdateName("");
  };

  const handleDeleteUpdate = (id: number) => {
    setUpdates(updates.filter((update) => update.id !== id));
  };

  const filteredUpdates = updates.filter((update) =>
    update.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-white p-6">
      <h1 className="text-[20px] font-medium text-gray-950 mb-6">Updates</h1>

      {/* Search and New Updates Button Row */}
      <div className="flex items-center justify-between mb-6">
        {/* Search Bar */}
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

        {/* New Updates Button */}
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
            {/* Drag Handle */}
            <RxDragHandleDots2
              className="text-gray-400 cursor-grab"
              size={20}
            />

            {/* Icon Image */}
            <div className="w-6 h-6 relative flex items-center justify-center">
              <Image
                src={trendingUp}
                alt="Upload icon"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>

            {/* Input Field */}
            <input
              type="text"
              placeholder="Enter Updates Name"
              value={newUpdateName}
              onChange={(e) => setNewUpdateName(e.target.value)}
              onKeyPress={(e) => {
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
            className="text-red-500 hover:text-red-700 transition-colors"
          >
            <MdOutlineDelete size={20} />
          </button>
        </div>

        {/* Existing Update Cards */}
        {filteredUpdates.map((update) => (
          <div
            key={update.id}
            className="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              {/* Drag Handle */}
              <RxDragHandleDots2
                className="text-gray-400 cursor-grab"
                size={20}
              />

              {/* Icon Image */}
              <div className="w-6 h-6 relative flex items-center justify-center">
                <Image
                  src={update.icon}
                  alt={update.name}
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>

              {/* Update Name */}
              <span className="font-normal text-gray-900">{update.name}</span>
            </div>

            {/* Delete Card Button */}
            <button
              onClick={() => handleDeleteUpdate(update.id)}
              className="text-red-500 hover:text-red-700 transition-colors"
            >
              <MdOutlineDelete size={20} />
            </button>
          </div>
        ))}
      </div>

      {/* Cancel and Save Buttons */}
      <div className="flex items-center justify-between gap-3 w-[497px]">
        <button className="w-[70px] h-10 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center justify-center">
          Cancel
        </button>
        <button className="w-[70px] h-10 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center justify-center">
          Save
        </button>
      </div>
    </div>
  );
};

export default UpdatePage;
