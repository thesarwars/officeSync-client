"use client";
import React, { useState } from "react";
import { RxDragHandleDots2 } from "react-icons/rx";
import { MdOutlineDelete } from "react-icons/md";
import { LuSearch, LuPlus } from "react-icons/lu";

const StatusPage = () => {
  const [statuses, setStatuses] = useState([
    { id: 1, name: "Brainstorm", color: "bg-purple-600" },
    { id: 2, name: "To-do", color: "bg-lime-500" },
    { id: 3, name: "In Progress", color: "bg-yellow-500" },
    { id: 4, name: "In-check", color: "bg-purple-600" },
    { id: 5, name: "Done", color: "bg-green-500" },
    { id: 6, name: "On-hold", color: "bg-red-500" },
  ]);

  const [searchQuery, setSearchQuery] = useState("");

  const handleDelete = (id: number) => {
    setStatuses(statuses.filter((status) => status.id !== id));
  };

  const filteredStatuses = statuses.filter((status) =>
    status.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-white p-6">
      <h1 className="text-[20px] font-medium text-gray-950 mb-6">Status</h1>

      {/* Search and New Status Button Row */}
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

        {/* New Status Button */}
        <button className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
          <LuPlus size={18} />
          <span className="text-sm font-medium">New Status</span>
        </button>
      </div>

      {/* Status Cards Container */}
      <div className="w-[497px] flex flex-col gap-2 mb-6">
        {filteredStatuses.map((status) => (
          <div
            key={status.id}
            className="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              {/* Drag Handle */}
              <RxDragHandleDots2
                className="text-gray-400 cursor-grab"
                size={20}
              />

              {/* Color Dot */}
              <div className={`w-6 h-6 rounded-full ${status.color}`}></div>

              {/* Status Name */}
              <span className="text-gray-900 font-normal">{status.name}</span>
            </div>

            {/* Delete Button */}
            <button
              onClick={() => handleDelete(status.id)}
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

export default StatusPage;
