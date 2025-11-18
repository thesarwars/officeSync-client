"use client";
import React, { useState } from "react";
import { MdOutlineDelete } from "react-icons/md";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image from "next/image";
import rgbIcon from "@/public/assets/settings/rgb.png";
import DragDropList from "@/components/shared/DragDropList";
import { BsThreeDotsVertical } from "react-icons/bs";

export interface Status {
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

interface StatusReusableComponentProps {
  title: string;
  initialStatuses: Status[];
  onSave: (statuses: Status[], deletedIds: number[]) => void;
}

const StatusReusableComponent: React.FC<StatusReusableComponentProps> = ({
  title,
  initialStatuses,
  onSave,
}) => {
  const [statuses, setStatuses] = useState<Status[]>(initialStatuses);
  const [originalStatuses, setOriginalStatuses] = useState<Status[]>(initialStatuses);
  const [searchQuery, setSearchQuery] = useState("");
  const [newStatusName, setNewStatusName] = useState("");
  const [selectedColor, setSelectedColor] = useState("bg-green-500");
  const [isColorDropdownOpen, setIsColorDropdownOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showNewStatusInput, setShowNewStatusInput] = useState(false);
  const [editingStatusId, setEditingStatusId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingColor, setEditingColor] = useState("");
  const [editColorDropdownOpen, setEditColorDropdownOpen] = useState(false);
  const [deletedStatusIds, setDeletedStatusIds] = useState<number[]>([]);

  const handleNewStatusClick = () => {
    setShowNewStatusInput(true);
    setNewStatusName("");
    setSelectedColor("bg-green-500");
  };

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
      setShowNewStatusInput(false);
      setHasChanges(true);
    }
  };

  const handleCancelNewStatus = () => {
    setNewStatusName("");
    setSelectedColor("bg-green-500");
    setShowNewStatusInput(false);
  };

  const handleEditStatus = (status: Status) => {
    setEditingStatusId(status.id);
    setEditingName(status.name);
    setEditingColor(status.color);
  };

  const handleSaveEdit = () => {
    if (editingStatusId && editingName.trim()) {
      setStatuses(statuses.map(status => 
        status.id === editingStatusId 
          ? { ...status, name: editingName, color: editingColor }
          : status
      ));
      setEditingStatusId(null);
      setEditingName("");
      setEditingColor("");
      setHasChanges(true);
    }
  };

  const handleCancelEdit = () => {
    setEditingStatusId(null);
    setEditingName("");
    setEditingColor("");
  };

  const handleDelete = (id: number) => {
    setDeletedStatusIds([...deletedStatusIds, id]);
    setHasChanges(true);
  };

  const handleReorder = (reorderedStatuses: Status[]) => {
    setStatuses(reorderedStatuses);
    setHasChanges(true);
  };

  const handleSave = async () => {
    const finalStatuses = statuses.filter(s => !deletedStatusIds.includes(s.id));
    onSave(finalStatuses, deletedStatusIds);
    setStatuses(finalStatuses);
    setOriginalStatuses([...finalStatuses]);
    setDeletedStatusIds([]);
    setHasChanges(false);
  };

  const handleCancel = () => {
    setStatuses([...originalStatuses]);
    setDeletedStatusIds([]);
    setShowNewStatusInput(false);
    setEditingStatusId(null);
    setHasChanges(false);
  };

  const displayStatuses = statuses.filter(status => !deletedStatusIds.includes(status.id));
  const filteredStatuses = displayStatuses.filter((status) =>
    status.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStatusItem = (status: Status) => {
    const isEditing = editingStatusId === status.id;

    return (
      <>
        {isEditing ? (
          <div className="relative flex items-center">
            <div className={`w-6 h-6 rounded-full ${editingColor}`}></div>
            <button
              onClick={() => setEditColorDropdownOpen(!editColorDropdownOpen)}
              className="ml-2"
            >
              <Image src={rgbIcon} alt="RGB" width={16} height={16} />
            </button>
            {editColorDropdownOpen && (
              <div className="absolute top-8 left-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-32">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => {
                      setEditingColor(color.value);
                      setEditColorDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
                  >
                    <div className={`w-4 h-4 rounded-full ${color.value}`}></div>
                    <span className="text-sm">{color.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className={`w-6 h-6 rounded-full ${status.color}`}></div>
        )}

        {isEditing ? (
          <input
            type="text"
            value={editingName}
            onChange={(e) => setEditingName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveEdit();
              if (e.key === "Escape") handleCancelEdit();
            }}
            className="flex-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            autoFocus
          />
        ) : (
          <span className="text-gray-900 font-normal flex-1">{status.name}</span>
        )}

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveEdit}
                className="text-green-600 hover:text-green-700 text-sm px-2 py-1"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="text-gray-500 hover:text-gray-700 text-sm px-2 py-1"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleEditStatus(status)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <BsThreeDotsVertical size={16} />
              </button>
              <button
                onClick={() => handleDelete(status.id)}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <MdOutlineDelete size={20} />
              </button>
            </>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col px-6 pt-6 pb-24">
      <h1 className="text-[20px] font-medium text-gray-950 mb-6">{title}</h1>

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
          onClick={handleNewStatusClick}
          className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
        >
          <LuPlus size={18} />
          <span className="text-sm font-medium">New Status</span>
        </button>
      </div>

      <div className="w-[497px] flex flex-col gap-2 mb-6">
        {showNewStatusInput && (
          <div className="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-6 h-6 rounded-full ${selectedColor}`}></div>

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
                        <div className={`w-4 h-4 rounded-full ${color.value}`}></div>
                        <span className="text-sm">{color.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input
                type="text"
                placeholder="Enter Status Name"
                value={newStatusName}
                onChange={(e) => setNewStatusName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddStatus();
                  if (e.key === "Escape") handleCancelNewStatus();
                }}
                className="flex-1 font-normal text-gray-900 placeholder:text-gray-400 bg-transparent border-none outline-none"
                autoFocus
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleAddStatus}
                disabled={!newStatusName.trim()}
                className="text-green-600 hover:text-green-700 text-sm px-2 py-1 disabled:text-gray-400"
              >
                Save
              </button>
              <button
                onClick={handleCancelNewStatus}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <MdOutlineDelete size={20} />
              </button>
            </div>
          </div>
        )}

        <DragDropList
          items={filteredStatuses}
          onReorder={handleReorder}
          renderItem={renderStatusItem}
          className="gap-2"
          itemClassName="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 justify-between"
        />
      </div>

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

export default StatusReusableComponent;
