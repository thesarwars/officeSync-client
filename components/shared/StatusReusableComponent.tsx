"use client";
import React, { useState, useEffect } from "react";
import { LuPlus } from "react-icons/lu";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import StatusItem from "./status/StatusItem";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { Status, IconOption } from "./status/types";
import StatusSearch from "./status/StatusSearch";
import StatusHeader from "./status/StatusHeader";
import StatusList from "./status/StatusList";
import useDebounce from "@/hooks/useDebounce";

interface StatusReusableComponentProps {
  title: string;
  initialStatuses: Status[];
  onCreate?: (status: Partial<Status>) => Promise<void>;
  onUpdate?: (status: Status) => Promise<void>;
  onDelete?: (id: string | number) => Promise<void>;
  onReorder: (reorderedStatuses: Status[]) => Promise<void>;
  isLoading?: boolean;
  isError?: boolean;
  isCreateLoading?: boolean;
  isUpdateLoading?: boolean;
  isDeleteLoading?: boolean;
  emptyMessage?: string;
  type?: 'color' | 'icon';
  iconOptions?: IconOption[];
  refetch?: () => Promise<unknown>;
}

const StatusReusableComponent: React.FC<StatusReusableComponentProps> = ({
  title,
  initialStatuses,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
  isLoading = false,
  isError = false,
  isCreateLoading = false,
  isUpdateLoading = false,
  isDeleteLoading = false,
  emptyMessage = "No items found",
  type = 'color',
  iconOptions = [],
  refetch,
}) => {
  const [statuses, setStatuses] = useState<Status[]>(initialStatuses);
  const [lockedIds, setLockedIds] = useState<Set<string | number>>(new Set());
  const [hasChanges, setHasChanges] = useState(false);
  const [isReorderSaving, setIsReorderSaving] = useState(false);

  useEffect(() => {
    if (!hasChanges) {
      setStatuses(initialStatuses);
    }
  }, [initialStatuses, hasChanges]);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [newStatusName, setNewStatusName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#10B981");
  const [selectedIcon, setSelectedIcon] = useState(iconOptions[0]?.value || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showNewStatusInput, setShowNewStatusInput] = useState(false);
  const [editingStatusId, setEditingStatusId] = useState<number | string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingColor, setEditingColor] = useState("");
  const [editingIcon, setEditingIcon] = useState("");
  const [editDropdownOpen, setEditDropdownOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [statusToDelete, setStatusToDelete] = useState<number | string | null>(null);

  const handleNewStatusClick = () => {
    setShowNewStatusInput(true);
    setNewStatusName("");
    if (type === 'color') {
      setSelectedColor("#10B981");
    } else {
      setSelectedIcon(iconOptions[0]?.value || "");
    }
    setIsDropdownOpen(false);
  };

  const handleAddStatus = async () => {
    if (newStatusName.trim() && onCreate) {
      const selectedIconOption = iconOptions.find(opt => opt.value === selectedIcon);

      const newStatusData: Partial<Status> = {
        name: newStatusName,
        order: (statuses?.length || 0) + 1,
        ...(type === 'color' ? { color: selectedColor } : { 
          icon: selectedIcon,
          color: selectedIconOption?.color || "#10B981" // Fallback to On Track color if not found
        })
      };

      try {
        await onCreate(newStatusData);
        setShowNewStatusInput(false);
        setNewStatusName("");
      } catch (error) {
        console.error("Failed to create status", error);
      }
    }
  };

  const handleCancelNewStatus = () => {
    setNewStatusName("");
    if (type === 'color') {
      setSelectedColor("#10B981");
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
      setEditingColor(status.color || "#10B981");
    } else {
      setEditingIcon(status.icon || iconOptions[0]?.value || "");
    }
  };

  const handleSaveEdit = async () => {
    if (editingStatusId && editingName.trim() && onUpdate) {
      const originalStatus = statuses.find(s => s.id === editingStatusId);
      if (!originalStatus) return;

      const selectedIconOption = iconOptions.find(opt => opt.value === editingIcon);

      const updatedStatus = {
        ...originalStatus,
        name: editingName,
        ...(type === 'color' ? { color: editingColor } : { 
          icon: editingIcon,
          color: selectedIconOption?.color || originalStatus.color || "#10B981"
        })
      };

      setEditingStatusId(null);
      setLockedIds((prev: Set<string | number>) => new Set(prev).add(editingStatusId));

      try {
        await onUpdate(updatedStatus);
      } catch (error) {
        console.error("Failed to update status", error);
      } finally {
        setLockedIds((prev: Set<string | number>) => {
          const next = new Set(prev);
          next.delete(editingStatusId);
          return next;
        });
      }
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

  const confirmDelete = async () => {
    if (statusToDelete && onDelete) {
      try {
        await onDelete(statusToDelete);
        setShowDeleteModal(false);
        setStatusToDelete(null);
      } catch (error) {
        console.error("Failed to delete status", error);
      } finally {
        setLockedIds((prev: Set<string | number>) => {
          const next = new Set(prev);
          next.delete(statusToDelete);
          return next;
        });
        setStatusToDelete(null);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setStatusToDelete(null);
  };

  const handleReorder = (reorderedStatuses: Status[]) => {
    setStatuses(reorderedStatuses);
    setHasChanges(true);
  };

  const handleSaveReorder = async () => {
    if (onReorder) {
      setIsReorderSaving(true);
      try {
        await onReorder(statuses);
        setHasChanges(false);
      } catch (error) {
        console.error("Reorder save failed:", error);
        setStatuses(initialStatuses);
        setHasChanges(false);
        if (refetch) await refetch();
      } finally {
        setIsReorderSaving(false);
      }
    }
  };

  const handleCancelReorder = () => {
    setStatuses(initialStatuses);
    setHasChanges(false);
  };

  const filteredStatuses = (statuses || []).filter((status: Status) =>
    status.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  const renderStatusItem = (status: Status) => (
    <div key={status.id} className={lockedIds.has(status.id) ? "opacity-50 pointer-events-none cursor-not-allowed w-full" : "w-full"}>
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
        isLoading={lockedIds.has(status.id)}
      />
    </div>
  );

  return (
    <>
      <MobileBackButton
        title={title}
        actionButton={
          <button
            onClick={handleNewStatusClick}
            disabled={isCreateLoading || isUpdateLoading || isDeleteLoading}
            className="w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            <LuPlus size={18} />
            <span className="text-sm font-medium">New Status</span>
          </button>
        }
      />

      <div className="flex flex-col px-4 lg:px-6 lg:pt-6 pb-24 max-w-[550px]">
        <StatusHeader title={title} onNewStatusClick={handleNewStatusClick} />

        {/* Search Section */}
        <div className="mb-6">
          <StatusSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        </div>

        {/* Status List */}
        <StatusList
          statuses={statuses}
          filteredStatuses={filteredStatuses}
          isLoading={isLoading}
          isError={isError}
          showNewStatusInput={showNewStatusInput}
          newStatusName={newStatusName}
          selectedColor={selectedColor}
          selectedIcon={selectedIcon}
          isDropdownOpen={isDropdownOpen}
          type={type}
          iconOptions={iconOptions}
          emptyMessage={emptyMessage}
          isCreateLoading={isCreateLoading}
          onReorder={handleReorder}
          renderStatusItem={renderStatusItem}
          onNameChange={setNewStatusName}
          onColorChange={setSelectedColor}
          onIconChange={setSelectedIcon}
          onToggleDropdown={() => setIsDropdownOpen(!isDropdownOpen)}
          onSaveNewStatus={handleAddStatus}
          onCancelNewStatus={handleCancelNewStatus}
          hasChanges={hasChanges}
          isReorderSaving={isReorderSaving}
          onSaveReorder={handleSaveReorder}
          onCancelReorder={handleCancelReorder}
        />

        <DeleteConfirmationModal
          isOpen={showDeleteModal}
          onConfirm={confirmDelete}
          onClose={cancelDelete}
          message="Are you sure? Do you want to delete this status?"
          isLoading={isDeleteLoading}
        />
      </div>
    </>
  );
};

export default StatusReusableComponent;
