"use client";
import React, { useState } from "react";
import { LuSearch, LuPlus } from "react-icons/lu";
import DragDropList from "@/components/shared/DragDropList";
import StatusItem from "./status/StatusItem";
import NewStatusInput from "./status/NewStatusInput";
import DeleteModal from "./status/DeleteModal";
import { Status, IconOption } from "./status/types";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useEffect } from "react";

interface StatusReusableComponentProps {
  title: string;
  initialStatuses: Status[];
  onSave: (statuses: Status[], deletedIds: (string | number)[]) => void;
  isLoading?: boolean;
  isError?: boolean;
  emptyMessage?: string;
  type?: 'color' | 'icon';
  iconOptions?: IconOption[];
}

const StatusReusableComponent: React.FC<StatusReusableComponentProps> = ({
  title,
  initialStatuses,
  onSave,
  isLoading = false,
  isError = false,
  emptyMessage = "No items found",
  type = 'color',
  iconOptions = [],
}) => {
  const [statuses, setStatuses] = useState<Status[]>(initialStatuses);
  const [originalStatuses, setOriginalStatuses] = useState<Status[]>(initialStatuses);

  useEffect(() => {
    setStatuses(initialStatuses);
    setOriginalStatuses(initialStatuses);
  }, [initialStatuses]);

  const [searchQuery, setSearchQuery] = useState("");
  const [newStatusName, setNewStatusName] = useState("");
  const [selectedColor, setSelectedColor] = useState("bg-green-500");
  const [selectedIcon, setSelectedIcon] = useState(iconOptions[0]?.value || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showNewStatusInput, setShowNewStatusInput] = useState(false);
  const [editingStatusId, setEditingStatusId] = useState<number | string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingColor, setEditingColor] = useState("");
  const [editingIcon, setEditingIcon] = useState("");
  const [editDropdownOpen, setEditDropdownOpen] = useState(false);
  const [deletedStatusIds, setDeletedStatusIds] = useState<(string | number)[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [statusToDelete, setStatusToDelete] = useState<number | string | null>(null);

  const handleNewStatusClick = () => {
    setShowNewStatusInput(true);
    setNewStatusName("");
    if (type === 'color') {
      setSelectedColor("bg-green-500");
    } else {
      setSelectedIcon(iconOptions[0]?.value || "");
    }
    setIsDropdownOpen(false);
  };

  const handleAddStatus = () => {
    if (newStatusName.trim()) {
      const newStatus: Status = {
        id: Date.now(),
        name: newStatusName,
        order: statuses.length + 1,
        ...(type === 'color' ? { color: selectedColor } : { icon: selectedIcon })
      };
      setStatuses([...statuses, newStatus]);
      setNewStatusName("");
      if (type === 'color') {
        setSelectedColor("bg-green-500");
      } else {
        setSelectedIcon(iconOptions[0]?.value || "");
      }
      setShowNewStatusInput(false);
      setHasChanges(true);
    }
  };

  const handleCancelNewStatus = () => {
    setNewStatusName("");
    if (type === 'color') {
      setSelectedColor("bg-green-500");
    } else {
      setSelectedIcon(iconOptions[0]?.value || "");
    }
    setIsDropdownOpen(false);
    setShowNewStatusInput(false);
  };

  const handleEditStatus = (status: Status) => {
    setEditingStatusId(status.id);
    setEditingName(status.name);
    if (type === 'color') {
      setEditingColor(status.color || "bg-green-500");
    } else {
      setEditingIcon(status.icon || iconOptions[0]?.value || "");
    }
  };

  const handleSaveEdit = () => {
    if (editingStatusId && editingName.trim()) {
      setStatuses(
        statuses.map((status) =>
          status.id === editingStatusId
            ? {
              ...status,
              name: editingName,
              ...(type === 'color' ? { color: editingColor } : { icon: editingIcon })
            }
            : status
        )
      );
      setEditingStatusId(null);
      setEditingName("");
      setEditingColor("");
      setEditingIcon("");
      setHasChanges(true);
    }
  };

  const handleCancelEdit = () => {
    setEditingStatusId(null);
    setEditingName("");
    setEditingColor("");
    setEditingIcon("");
  };

  const handleDelete = (id: string | number) => {
    setStatusToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (statusToDelete) {
      setStatuses(statuses.filter(status => status.id !== statusToDelete));
      setDeletedStatusIds(prev => [...prev, statusToDelete]);
      setHasChanges(true);
    }
    setShowDeleteModal(false);
    setStatusToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setStatusToDelete(null);
  };

  const handleReorder = (reorderedStatuses: Status[]) => {
    setStatuses(reorderedStatuses);
    setHasChanges(true);
  };

  const handleSave = async () => {
    onSave(statuses, deletedStatusIds);
    setOriginalStatuses([...statuses]);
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

  const filteredStatuses = statuses.filter((status) =>
    status.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStatusItem = (status: Status) => (
    <StatusItem
      status={status}
      isEditing={editingStatusId === status?.id}
      editingName={editingName}
      editingColor={editingColor}
      editingIcon={editingIcon}
      editDropdownOpen={editDropdownOpen}
      onEdit={handleEditStatus}
      onDelete={handleDelete}
      onSaveEdit={handleSaveEdit}
      onCancelEdit={handleCancelEdit}
      onNameChange={setEditingName}
      onColorChange={setEditingColor}
      onIconChange={setEditingIcon}
      onToggleDropdown={() => setEditDropdownOpen(!editDropdownOpen)}
      type={type}
      iconOptions={iconOptions}
    />
  );

  return (
    <>
      <MobileBackButton
        title={title}
        actionButton={
          <button
            onClick={handleNewStatusClick}
            className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <LuPlus size={18} />
            <span className="text-sm font-medium">New Status</span>
          </button>
        }
      />

      <div className="flex flex-col px-4 lg:px-6 lg:pt-6 pb-24">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6">
          {title}
        </h1>

        {/* Search and New Status Button Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pt-4 lg:pt-0">
          <div className="relative w-full sm:w-[320px] h-10">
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

          {/* Desktop New Status Button */}
          <div className="hidden lg:block">
            <button
              onClick={handleNewStatusClick}
              className="flex w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
            >
              <LuPlus size={18} />
              <span className="text-sm font-medium">New Status</span>
            </button>
          </div>
        </div>

        {/* Status List */}
        <div className="w-full lg:w-[497px] flex flex-col gap-2 mb-6 min-h-[100px]">
          {isLoading ? (
            <LoadingSpinner className="h-40" />
          ) : isError ? (
            <div className="flex items-center justify-center h-40 text-red-500">
              Error loading data. Please try again.
            </div>
          ) : (
            <>
              {showNewStatusInput && (
                <NewStatusInput
                  newStatusName={newStatusName}
                  selectedColor={selectedColor}
                  selectedIcon={selectedIcon}
                  isDropdownOpen={isDropdownOpen}
                  onNameChange={setNewStatusName}
                  onColorChange={setSelectedColor}
                  onIconChange={setSelectedIcon}
                  onToggleDropdown={() => setIsDropdownOpen(!isDropdownOpen)}
                  onSave={handleAddStatus}
                  onCancel={handleCancelNewStatus}
                  type={type}
                  iconOptions={iconOptions}
                />
              )}

              {filteredStatuses?.length === 0 && !showNewStatusInput ? (
                <div className="flex items-center justify-center h-40 text-gray-500 italic">
                  {emptyMessage}
                </div>
              ) : (
                <DragDropList
                  items={filteredStatuses}
                  onReorder={handleReorder}
                  renderItem={renderStatusItem}
                  className="gap-2"
                  itemClassName="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 justify-between"
                />
              )}
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 w-full lg:w-[497px]">
          <button
            onClick={handleCancel}
            className="w-[70px] h-10 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center justify-center"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`w-[70px] h-10 rounded-lg text-white transition-colors flex items-center justify-center ${hasChanges
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
              }`}
          >
            Save
          </button>
        </div>

        <DeleteModal
          isOpen={showDeleteModal}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      </div>
    </>
  );
};

export default StatusReusableComponent;
