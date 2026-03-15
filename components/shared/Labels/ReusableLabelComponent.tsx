/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { GoArrowDown } from "react-icons/go";
import { LuSearch, LuPlus } from "react-icons/lu";
import { toast } from "sonner";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import useDebounce from "@/hooks/useDebounce";
import LabelFormRow, { COL_TEMPLATE } from "./LabelFormRow";
import LabelViewRow from "./LabelViewRow";
import type { Label } from "./types";

interface ReusableLabelComponentProps {
  title: string;
  useGetLabelsQuery: any;
  useCreateLabelMutation: any;
  useUpdateLabelMutation: any;
  useDeleteLabelMutation: any;
}

const ReusableLabelComponent = ({
  title,
  useGetLabelsQuery,
  useCreateLabelMutation,
  useUpdateLabelMutation,
  useDeleteLabelMutation,
}: ReusableLabelComponentProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);

  // Shared form state for both add & edit
  const [labelName, setLabelName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("");
  const [selectedColor, setSelectedColor] = useState("#10B981");
  const [showIconModal, setShowIconModal] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [labelToDelete, setLabelToDelete] = useState<string | null>(null);

  const { data: labelsData, isLoading, isError } = useGetLabelsQuery(undefined);
  const [createLabel, { isLoading: isCreating }] = useCreateLabelMutation();
  const [updateLabel, { isLoading: isUpdating }] = useUpdateLabelMutation();
  const [deleteLabel, { isLoading: isDeleting }] = useDeleteLabelMutation();

  const labels: Label[] = labelsData?.data || [];

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const resetForm = () => {
    setIsAddingNew(false);
    setEditingLabelId(null);
    setLabelName("");
    setSelectedIcon("");
    setSelectedColor("#10B981");
    setShowIconModal(false);
    setShowColorDropdown(false);
  };

  const handleAddNewLabel = () => {
    resetForm();
    setIsAddingNew(true);
  };

  const handleEditLabel = (label: Label) => {
    setEditingLabelId(label.id);
    setIsAddingNew(false);
    setLabelName(label.name);
    setSelectedIcon(label.icon || "");
    setSelectedColor(label.color || "#10B981");
    setShowColorDropdown(false);
  };

  const handleSaveLabel = async () => {
    if (!labelName.trim()) {
      toast.error("Label name is required");
      return;
    }
    const payload = { name: labelName.trim(), icon: selectedIcon, color: selectedColor };
    try {
      if (editingLabelId) {
        await updateLabel({ id: editingLabelId, ...payload }).unwrap();
        toast.success("Label updated successfully");
      } else {
        await createLabel(payload).unwrap();
        toast.success("Label created successfully");
      }
      resetForm();
    } catch (error: any) {
      console.log(error);
      toast.error("Failed to save label");
    }
  };

  const handleDeleteLabel = (id: string) => {
    setLabelToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (labelToDelete) {
      try {
        await deleteLabel(labelToDelete).unwrap();
        toast.success("Label deleted successfully");
      } catch (error: any) {
        console.error(error);
        toast.error("Failed to delete label");
      } finally {
        setShowDeleteModal(false);
        setLabelToDelete(null);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setLabelToDelete(null);
  };

  const searchedLabels = labels.filter((label) =>
    label.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  if (isError) return <div className="p-6 text-red-500 text-center">Failed to load labels.</div>;

  // Shared form row props
  const formRowProps = {
    labelName,
    selectedIcon,
    selectedColor,
    showColorDropdown,
    onNameChange: setLabelName,
    onColorToggle: () => setShowColorDropdown((v) => !v),
    onColorSelect: setSelectedColor,
    onColorClose: () => setShowColorDropdown(false),
    onIconModalOpen: () => setShowIconModal(true),
    onSave: handleSaveLabel,
    onCancel: resetForm,
  };

  return (
    <>
      <MobileBackButton
        title={title}
        actionButton={
          <button
            onClick={handleAddNewLabel}
            className="w-[127px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <LuPlus className="w-5 h-5" />
            <span>New Label</span>
          </button>
        }
      />
      <div className="flex flex-col lg:pt-5">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          {title}
        </h1>

        {/* Toolbar */}
        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
          <div className="relative w-full sm:w-[320px] h-10">
            <LuSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by Name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div className="hidden lg:block">
            <button
              onClick={handleAddNewLabel}
              className="w-[127px] h-10 px-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <LuPlus className="w-5 h-5" />
              <span>New Label</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="w-full bg-white">
          <div className="overflow-x-auto min-h-[300px]">
            <div className="min-w-[560px]">
              {/* Header */}
              <div className={`${COL_TEMPLATE} gap-2 px-3 py-4 border-b border-gray-200`}>
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950">
                  Name <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Usage</div>
                <div className="text-sm font-medium text-gray-950">Last Applied</div>
                <div className="text-sm font-medium text-gray-950">Created</div>
                <div className="text-sm font-medium text-gray-950 text-right">Action</div>
              </div>

              {/* Add-new row */}
              {isAddingNew && (
                <LabelFormRow
                  {...formRowProps}
                  isLoading={isCreating}
                  extraCells={
                    <>
                      <div />
                      <div />
                      <div />
                    </>
                  }
                />
              )}

              {/* Label rows */}
              {isLoading ? (
                <div className="flex items-center justify-center p-20">
                  <LoadingSpinner />
                </div>
              ) : searchedLabels?.length === 0 && !isAddingNew ? (
                <div className="p-10 text-center text-gray-500">No labels found.</div>
              ) : (
                searchedLabels?.map((label, index) =>
                  editingLabelId === label.id ? (
                    <LabelFormRow
                      key={label.id}
                      {...formRowProps}
                      isLoading={isUpdating}
                      extraCells={
                        <>
                          <div className="text-sm text-gray-400">{label.usage || "0"}</div>
                          <div className="text-sm text-gray-400">
                            {label.lastApplied || "Never"}
                          </div>
                          <div className="text-sm text-gray-400">
                            {new Date(label.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </div>
                        </>
                      }
                    />
                  ) : (
                    <LabelViewRow
                      key={label.id}
                      label={label}
                      index={index}
                      onEdit={handleEditLabel}
                      onDelete={handleDeleteLabel}
                    />
                  )
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <LibraryIconModal
        isOpen={showIconModal}
        onClose={() => setShowIconModal(false)}
        onSelect={(icon) => {
          setSelectedIcon(icon);
          setShowIconModal(false);
        }}
        selectedIcon={selectedIcon}
      />
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onConfirm={confirmDelete}
        onClose={cancelDelete}
        message="Are you sure? Do you want to delete this label?"
        isLoading={isDeleting}
      />
    </>
  );
};

export default ReusableLabelComponent;
