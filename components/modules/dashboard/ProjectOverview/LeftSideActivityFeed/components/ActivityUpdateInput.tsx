"use client";
import React, { memo, useCallback, useEffect, useState } from "react";
import { HiX } from "react-icons/hi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ProjectStatusIcon from "@/components/shared/ProjectStatusIcon";
import ProjectUpdateDropdown from "@/components/shared/Dropdown/ProjectUpdateDropdown";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import { ActivityUpdateInputProps } from "@/types/Timeline/TimelineType";

const ActivityUpdateInput = memo<ActivityUpdateInputProps>(({
  initialText,
  selectedUpdate,
  setSelectedUpdate,
  isEditing,
  onCancelEdit,
  onPostUpdate,
  attachedFiles,
  removeFile,
  currentFiles = [],
  removeCurrentFile,
  onFileUpload,
  isInputFocused,
  setIsInputFocused,
  updateTypes,
  isLoadingTypes,
  isCreating,
  isUpdating,
  isUploading,
  fileInputRef,
  statusButtonRef,
  showStatusDropdown,
  setShowStatusDropdown,
}) => {
  const [localUpdateText, setLocalUpdateText] =useState(initialText);

  useEffect(() => {
    setLocalUpdateText(initialText);
  }, [initialText]);

  const currentUpdateType = updateTypes.find((t) => t.id === selectedUpdate);
  const isProcessing = isCreating || isUpdating || isUploading;
  
  const handlePost = useCallback(async () => {
    const success = await onPostUpdate(localUpdateText);
    if (success) {
      setLocalUpdateText("");
    }
  }, [onPostUpdate, localUpdateText]);

  return (
    <div className="shrink-0 sm:px-6 px-3 pb-3 sm:pb-6">
      <div className=" bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="px-4 pt-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {isEditing ? "Edit Project-Update" : "Add Project-Update"}
            </span>
            {isEditing && (
              <button
                onClick={onCancelEdit}
                className="text-xs text-blue-600 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <textarea
            placeholder="Write a project update..."
            className="w-full text-gray-800 placeholder-gray-500 bg-transparent focus:outline-none resize-none text-sm transition-all duration-200"
            rows={isInputFocused ? 3 : 1}
            value={localUpdateText}
            onChange={(e) => setLocalUpdateText(e.target.value)}
            onFocus={() => setIsInputFocused(true)}
          />
        </div>

        {/* File Preview */}
        {(attachedFiles?.length > 0 || currentFiles?.length > 0) && (
          <div className="px-4 py-2 border-b border-gray-200">
            <div className="flex flex-wrap gap-2">
              {/* Current (Server) Files */}
              {currentFiles?.map((file) => (
                <div
                  key={file?.id}
                  className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-md border border-blue-100"
                >
                  <span className="text-sm text-blue-700 max-w-[200px] truncate">{file?.originalName}</span>
                  <button
                    onClick={() => removeCurrentFile?.(file.id)}
                    className="text-blue-500 hover:text-red-500"
                  >
                    <HiX size={16} />
                  </button>
                </div>
              ))}

              {/* Newly Attached Files */}
              {attachedFiles?.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md"
                >
                  <span className="text-sm text-gray-700 max-w-[200px] truncate">{file?.name}</span>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-gray-500 hover:text-red-500"
                  >
                    <HiX size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Post Update Button Area */}
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-2">
            {/* Project Status Dropdown */}
            <div className="relative">
              <button
                ref={statusButtonRef}
                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-200 hover:bg-gray-100 min-w-[40px] justify-center"
                disabled={isLoadingTypes || isProcessing}
                style={currentUpdateType ? {
                  backgroundColor: `${currentUpdateType.color}10`,
                  borderColor: `${currentUpdateType.color}40`,
                } : {}}
              >
                {isLoadingTypes ? (
                  <LoadingSpinner className="h-auto" iconClassName="w-4 h-4 text-blue-600" />
                ) : (
                  <>
                    <ProjectStatusIcon icon={currentUpdateType?.icon || "at-risk"} color={currentUpdateType?.color} />
                    <span
                      className="text-sm font-medium hidden sm:inline"
                      style={{ color: currentUpdateType?.color }}
                    >
                      {currentUpdateType?.name || "Select Status"}
                    </span>
                  </>
                )}
              </button>

              <ProjectUpdateDropdown
                isOpen={showStatusDropdown}
                onClose={() => setShowStatusDropdown(false)}
                selectedUpdate={selectedUpdate}
                onSelectUpdate={setSelectedUpdate}
                buttonRef={statusButtonRef}
              />
            </div>
            
            <button
              className="p-2 text-gray-600 rounded-md hover:bg-gray-100"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
            >
              <AttachmentSVGComponent />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={onFileUpload}
            />
          </div>

          <button
            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            onClick={handlePost}
            disabled={isProcessing}
          >
            {isProcessing && <LoadingSpinner className="h-auto" iconClassName="w-4 h-4 text-white" />}
            {isEditing ? "Update Status" : "Post Update"}
          </button>
        </div>
      </div>
    </div>
  );
});

ActivityUpdateInput.displayName = "ActivityUpdateInput";

export default ActivityUpdateInput;
