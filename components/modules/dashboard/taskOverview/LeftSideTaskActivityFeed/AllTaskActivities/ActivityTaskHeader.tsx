import React, { useState } from "react";
import Link from "next/link";
import { FiPlus, FiX, FiCheck } from "react-icons/fi";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
import SafeHtml from "@/components/shared/SafeHtml";
import { Task } from "@/types/tasks/Tasks";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

interface TaskHeaderProps {
  task: Task;
  onNewSubtask: () => void;
  onUpdateTask: (data: { name?: string; summary?: string; files: File[] }) => Promise<void>;
  isUpdating: boolean;
}

const ActivityTaskHeader = ({
  task,
  onNewSubtask,
  onUpdateTask,
  isUpdating,
}: TaskHeaderProps) => {
  // States for visibility
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  // States for local edits
  const [summaryText, setSummaryText] = useState("");
  const [nameText, setNameText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const editor = useTipTapEditor({
    initialContent: task.shortSummary || "",
    onUpdate: (content) => {
      setSummaryText(content);
    },
    minHeight: "120px",
    maxHeight: "200px",
  });

  // --- Handlers ---

  const handleNameEditStart = () => {
    setNameText(task.name); 
    setIsEditingName(true);
  };

  const handleNameSave = async () => {
    if (nameText.trim() === "") return;
    await onUpdateTask({ name: nameText, files: [] });
    setIsEditingName(false);
  };

  const handleNameCancel = () => {
    setIsEditingName(false);
  };

  const handleSummaryEditStart = () => {
    const currentSummary = task.shortSummary || "";
    setSummaryText(currentSummary);
    if (editor) {
      editor.commands.setContent(currentSummary);
    }
    setIsEditingSummary(true);
  };

  const handleSummarySave = async () => {
    try {
      const cleanedSummary = isHtmlEmpty(summaryText) ? "" : summaryText;
      await onUpdateTask({ summary: cleanedSummary, files: attachedFiles });
      setIsEditingSummary(false);
    } catch (error) {
      console.error("Summary update failed", error);
    }
  };

  const handleSummaryCancel = () => {
    setIsEditingSummary(false);
    setAttachedFiles([]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="py-4 sm:py-6 border-b border-gray-200">
      <div className="flex flex-row sm:items-center justify-between px-3 sm:px-4 md:px-6 gap-3">
        <div className="pb-2 sm:pb-4 flex-1">
          {isEditingName ? (
            <div className="flex items-center gap-2 w-full">
              <input
                type="text"
                value={nameText}
                onChange={(e) => setNameText(e.target.value)}
                className="text-base sm:text-lg md:text-[20px] font-semibold text-gray-950 bg-transparent border-b border-blue-600 outline-none flex-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNameSave();
                  if (e.key === "Escape") handleNameCancel();
                }}
              />
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNameSave}
                  disabled={isUpdating}
                  className="p-1 rounded-full hover:bg-green-50 disabled:opacity-50 transition-colors"
                  title="Save Name"
                >
                  <FiCheck className="w-5 h-5 text-green-600" />
                </button>
                <button
                  onClick={handleNameCancel}
                  disabled={isUpdating}
                  className="p-1 rounded-full hover:bg-red-50 disabled:opacity-50 transition-colors"
                  title="Cancel"
                >
                  <FiX className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>
          ) : (
            <p 
              className="text-base sm:text-lg md:text-[20px] font-semibold text-gray-950 cursor-pointer hover:text-gray-700 transition-colors"
              onClick={handleNameEditStart}
            >
              {task?.name}
            </p>
          )}

          {task?.parentTask ? (
            <p className="text-gray-500 text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 flex-wrap mt-1">
              <span>Sub Task of</span>
              <span 
                className="inline-block rounded-full w-2.5 h-2.5" 
                style={{ backgroundColor: task.parentTask.status?.color || "#a3e634" }}
              ></span>
              <Link 
                href={`/task/${task.parentTask.id}`}
                className="text-gray-900 font-medium hover:text-blue-600 transition-colors"
              >
                {task.parentTask.name}
              </Link>
            </p>
          ) : (
            <p className="text-gray-500 text-xs sm:text-sm mt-1">Main Task</p>
          )}
        </div>

        <button
          onClick={onNewSubtask}
          className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base font-medium flex items-center justify-center gap-2 self-start sm:self-auto shrink-0"
        >
          <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden md:inline">New Sub-task</span>
        </button>
      </div>

      <div className="px-3 sm:px-4 md:px-6 mt-3 sm:mt-4 space-y-3">
        {isEditingSummary ? (
          <div className="w-full rounded-lg border border-gray-200 flex flex-col">
            {editor && <ReuseableTipTapEditorToolbar editor={editor} />}
            <div className="min-h-[120px] max-h-[200px] p-3.5 overflow-auto">
              {editor && <EditorContent editor={editor} />}
            </div>
            <hr className="border-gray-200 w-full" />
          </div>
        ) : (
          <div
            onClick={handleSummaryEditStart}
            className="flex-1 text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none pb-2 cursor-pointer min-h-6"
          >
            {!isHtmlEmpty(task?.shortSummary || "") ? (
              <SafeHtml html={task?.shortSummary || ""} />
            ) : (
              <span className="text-gray-500">Add a short Summary</span>
            )}
          </div>
        )}

        {attachedFiles?.length > 0 && (
          <div className="space-y-1">
            {attachedFiles?.map((file, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <span>{file?.name}</span>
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

        {isEditingSummary && (
          <div className="flex gap-2">
            <button
              onClick={handleSummarySave}
              disabled={isUpdating}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[80px] gap-2"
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
              onClick={handleSummaryCancel}
              disabled={isUpdating}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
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