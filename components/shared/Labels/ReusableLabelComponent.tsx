/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { FaCheck, FaXmark, FaChevronDown } from "react-icons/fa6";
import { GoArrowDown } from "react-icons/go";
import { BsThreeDotsVertical } from "react-icons/bs";
import { LuSearch, LuPlus, LuTrash2, LuPencil } from "react-icons/lu";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "sonner";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import OfficeWorkSVGComponent from "@/public/assets/iconLibrary/OfficeWork";
import useDebounce from "@/hooks/useDebounce";

interface Label {
  id: string;
  name: string;
  icon: string | null;
  color: string;
  createdAt: string;
  usage?: string;
  lastApplied?: string;
}

interface ReusableLabelComponentProps {
  title: string;
  useGetLabelsQuery: any;
  useCreateLabelMutation: any;
  useUpdateLabelMutation: any;
  useDeleteLabelMutation: any;
}

const COLORS = [
  "#EF4444", // Red
  "#3B82F6", // Blue
  "#8B5CF6", // Violet
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#6366F1", // Indigo
  "#EC4899", // Pink
  "#71717A", // Zinc
];

const ReusableLabelComponent: React.FC<ReusableLabelComponentProps> = ({
  title,
  useGetLabelsQuery,
  useCreateLabelMutation,
  useUpdateLabelMutation,
  useDeleteLabelMutation,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [labelName, setLabelName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLORS[1]); // Default to Blue
  const [showIconModal, setShowIconModal] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [labelToDelete, setLabelToDelete] = useState<string | null>(null);
  const itemsPerPage = 10;
  
  const menuRef = useRef<HTMLDivElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  const { data: labelsData, isLoading, isError } = useGetLabelsQuery();
  const [createLabel, { isLoading: isCreating }] = useCreateLabelMutation();
  const [updateLabel, { isLoading: isUpdating }] = useUpdateLabelMutation();
  const [deleteLabel, { isLoading: isDeleting }] = useDeleteLabelMutation();

  const labels: Label[] = labelsData?.data || [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddNewLabel = () => {
    setIsAddingNew(true);
    setEditingLabelId(null);
    setLabelName("");
    setSelectedIcon("");
    setSelectedColor(COLORS[1]);
  };

  const handleEditLabel = (label: Label) => {
    setEditingLabelId(label.id);
    setIsAddingNew(false);
    setLabelName(label.name);
    setSelectedIcon(label.icon || "");
    setSelectedColor(label.color || COLORS[1]);
    setActiveMenuId(null);
  };

  const handleSaveLabel = async () => {
    if (!labelName.trim()) {
      toast.error("Label name is required");
      return;
    }

    const payload = {
      name: labelName.trim(),
      icon: selectedIcon,
      color: selectedColor,
    };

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
    setActiveMenuId(null);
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

  const resetForm = () => {
    setIsAddingNew(false);
    setEditingLabelId(null);
    setLabelName("");
    setSelectedIcon("");
    setSelectedColor(COLORS[1]);
    setShowIconModal(false);
    setShowColorDropdown(false);
  };

  const searchedLabels = labels.filter((label) =>
    label.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(searchedLabels.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLabels = searchedLabels.slice(startIndex, startIndex + itemsPerPage);

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <div className="p-6 text-red-500 text-center">Failed to load labels.</div>;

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
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6 ">
          {title}
        </h1>

        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
          <div className="relative w-full sm:w-[320px] h-10">
            <LuSearch
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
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
              className="w-[127px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <LuPlus className="w-5 h-5" />
              <span>New Label</span>
            </button>
          </div>
        </div>

        <div className="w-full bg-white">
          <div className="overflow-x-auto min-h-[300px]">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950">
                  Name
                  <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Usage</div>
                <div className="text-sm font-medium text-gray-950">Last Applied</div>
                <div className="text-sm font-medium text-gray-950">Created</div>
              </div>

              {(isAddingNew || editingLabelId) && (
                <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 bg-blue-50/30 items-center">
                  <div className="flex items-center gap-4">
                    {/* Color Picker Dropdown */}
                    <div className="relative" ref={colorPickerRef}>
                      <button
                        type="button"
                        onClick={() => setShowColorDropdown(!showColorDropdown)}
                        className="flex items-center gap-2 px-2 py-1.5 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
                      >
                        <div
                          className="w-4 h-4 rounded-full border border-gray-100"
                          style={{ backgroundColor: selectedColor }}
                        />
                        <FaChevronDown className={`w-2.5 h-2.5 text-gray-400 transition-transform ${showColorDropdown ? "rotate-180" : ""}`} />
                      </button>

                      {showColorDropdown && (
                        <div className="absolute left-0 top-full mt-2 p-3 bg-white border border-gray-200 rounded-xl shadow-xl z-20 grid grid-cols-4 gap-3 min-w-[140px]">
                          {COLORS.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => {
                                setSelectedColor(color);
                                setShowColorDropdown(false);
                              }}
                              className={`w-5 h-5 rounded-full transition-all hover:scale-110 ${
                                selectedColor === color ? "ring-2 ring-offset-2 ring-blue-500 scale-105" : ""
                              }`}
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Icon Modal Trigger */}
                    <button
                      type="button"
                      onClick={() => setShowIconModal(true)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors border border-gray-200 bg-white group"
                      title="Select Icon"
                    >
                      {selectedIcon ? (
                        <span className="text-lg text-gray-900 group-hover:scale-110 transition-transform">
                          {React.createElement(getLibraryIcon(selectedIcon) || "span")}
                        </span>
                      ) : (
                        <OfficeWorkSVGComponent color={selectedColor} className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      )}
                    </button>

                    <input
                      type="text"
                      placeholder="Enter Label Name"
                      value={labelName}
                      onChange={(e) => setLabelName(e.target.value)}
                      autoFocus
                      className="flex-1 text-sm bg-transparent border-none outline-none placeholder:text-gray-400 font-medium"
                    />
                  </div>
                  <div />
                  <div />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={resetForm}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                      disabled={isCreating || isUpdating}
                    >
                      <FaXmark className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={handleSaveLabel}
                      className="p-1 hover:bg-blue-100 rounded transition-colors"
                      disabled={isCreating || isUpdating}
                    >
                      {isCreating || isUpdating ? (
                        <ImSpinner2 className="w-4 h-4 animate-spin text-blue-600" />
                      ) : (
                        <FaCheck className="w-4 h-4 text-blue-600" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {paginatedLabels?.length === 0 && !isAddingNew ? (
                <div className="p-10 text-center text-gray-500">No labels found.</div>
              ) : (
                paginatedLabels?.map((label, index) => (
                  <div
                    key={label?.id}
                    className={`grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
                      index % 2 === 1 ? "bg-black/[0.02]" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 flex items-center justify-center rounded-full overflow-hidden"
                        style={{ backgroundColor: `${label?.color}20`, color: label?.color }} // 15 is ~8% opacity
                      >
                        {label?.icon ? (
                          <div className="text-lg">
                            {React.createElement(getLibraryIcon(label?.icon) || "span")}
                          </div>
                        ) : (
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: label?.color }}
                          />
                        )}
                      </div>
                      <span className="text-sm text-gray-950 font-medium">{label?.name}</span>
                    </div>

                    <div className="text-sm text-gray-600">{label?.usage || "0"}</div>

                    <div className="text-sm text-gray-600">{label?.lastApplied || "Never"}</div>

                    <div className="flex items-center justify-between relative">
                      <span className="text-sm text-gray-600">
                        {new Date(label.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <div className="relative">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === label?.id ? null : label?.id)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                          <BsThreeDotsVertical className="w-4 h-4 text-gray-500" />
                        </button>
                        {activeMenuId === label?.id && (
                          <div
                            ref={menuRef}
                            className="absolute right-0 top-full mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1"
                          >
                            <button
                              onClick={() => handleEditLabel(label)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <LuPencil className="w-4 h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteLabel(label?.id)}
                              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <LuTrash2 className="w-4 h-4" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-6">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-200 rounded-md disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-200 rounded-md disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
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
