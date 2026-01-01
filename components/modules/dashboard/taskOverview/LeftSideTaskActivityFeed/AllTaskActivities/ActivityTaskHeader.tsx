import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { FiX } from "react-icons/fi";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
import SafeHtml from "@/components/shared/SafeHtml";
import { Task } from "@/types/tasks/Tasks";

interface TaskHeaderProps {
  task: Task;
  onNewSubtask: () => void;
  onUpdateTask: (data: { summary: string; files: File[] }) => Promise<void>;
  isUpdating: boolean;
}

const ActivityTaskHeader: React.FC<TaskHeaderProps> = ({
  task,
  onNewSubtask,
  onUpdateTask,
  isUpdating,
}) => {
  const existingSummary = task.shortSummary || "";

  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [summaryText, setSummaryText] = useState(existingSummary);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [showActions, setShowActions] = useState(false);

  const editor = useTipTapEditor({
    initialContent: existingSummary,
    onUpdate: (content) => {
      setSummaryText(content);
      setShowActions(true);
    },
    minHeight: "120px",
    maxHeight: "200px",
  });

  const handleSummaryClick = () => {
    setIsEditingSummary(true);
    setShowActions(true);
  };



  const removeFile = (index: number) => {
    const newFiles = attachedFiles.filter((_, i) => i !== index);
    setAttachedFiles(newFiles);
    // Keep Save/Cancel buttons visible if we're in editing mode or have editor content
    if (newFiles.length === 0 && !isEditingSummary && (!editor || editor.isEmpty)) {
      setShowActions(false);
    }
  };

  const handleSave = () => {
    console.log("Saving:", { summary: summaryText, files: attachedFiles });
    onUpdateTask({ summary: summaryText, files: attachedFiles });
    setIsEditingSummary(false);
    setShowActions(false);
  };

  const handleCancel = () => {
    setSummaryText(existingSummary);
    setAttachedFiles([]);
    setIsEditingSummary(false);
    setShowActions(false);
    if (editor) {
      editor.commands.setContent(existingSummary);
    }
  };

  return (
    <div className="py-4 sm:py-6 border-b border-gray-200">
      <div className="flex flex-row sm:items-center justify-between px-3 sm:px-4 md:px-6 gap-3">
        <div className="pb-2 sm:pb-4">
          <p className="text-base sm:text-lg md:text-[20px] font-semibold text-gray-950">
            {task.name}
          </p>
          {task.parentTaskIdentifier && (
            <p className="text-gray-500 text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span>{task.name} created from</span>
              <span className="inline-block bg-[#a3e634] rounded-full w-2.5 h-2.5 sm:w-3 sm:h-3"></span>
              <span className="text-gray-500 font-medium">{task.parentTaskIdentifier}</span>
            </p>
          )}
          {!task.parentTaskIdentifier && (
            <p className="text-gray-500 text-xs sm:text-sm">
              Parent Task
            </p>
          )}
        </div>
        {/* Show full button on md+, icon only on sm and xs */}
        <button
          onClick={onNewSubtask}
          className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base font-medium flex items-center justify-center gap-2 self-start sm:self-auto shrink-0"
        >
          <FiPlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          <span className="hidden md:inline">New Sub-task</span>
        </button>
      </div>

      <div className="px-3 sm:px-4 md:px-6 mt-3 sm:mt-4 space-y-3">
        {isEditingSummary ? (
          <div className="w-full rounded-lg border border-gray-200 flex flex-col">
            {/* Toolbar */}
            {editor && <ReuseableTipTapEditorToolbar editor={editor} />}

            {/* Editor Body */}
            <div className="min-h-[120px] max-h-[200px] p-3.5 overflow-hidden">
              {editor && <EditorContent editor={editor} />}
            </div>

            {/* Separator */}
            <hr className="border-gray-200 w-full" />

            {/* Bottom Section with Attach Button - Commented out */}
            {/* <div className="w-full py-2 px-3.5 flex items-center justify-between">
              <label className="bg-gray-100 p-1.5 rounded-lg hover:bg-gray-200 cursor-pointer">
                <AttachSVGComponent />
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  multiple
                />
              </label>
            </div> */}
          </div>
        ) : (
          <div
            onClick={handleSummaryClick}
            className="flex-1 text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none pb-2 cursor-pointer min-h-6"
          >
            {existingSummary ? (
              <SafeHtml html={existingSummary} />
            ) : (
              <span className="text-gray-500">Add a short Summary</span>
            )}
          </div>
        )}

        {attachedFiles.length > 0 && (
          <div className="space-y-1">
            {attachedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm text-gray-600"
              >
                <span>{file.name}</span>
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FiX size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {showActions && (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={isUpdating}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isUpdating ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </button>
            <button
              onClick={handleCancel}
              disabled={isUpdating}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityTaskHeader;
