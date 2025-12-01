import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { FiX } from "react-icons/fi";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/NewEmailModal/ReuseableTipTapEditorToolbar";

interface TaskHeaderProps {
  onNewSubtask: () => void;
  onUpdateTask: (data: { summary: string; files: File[] }) => void;
}

const ActivityTaskHeader: React.FC<TaskHeaderProps> = ({
  onNewSubtask,
  onUpdateTask,
}) => {
  // Mock data - in future this will come from API
  const [existingSummary] = useState(""); // Change to actual data when available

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    setShowActions(true);
    e.target.value = "";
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
    <div className="py-6 border-b border-gray-200 ">
      <div className="flex items-center justify-between px-6">
        <div className="pb-4">
          <p className="text-[20px] font-semibold text-gray-950">
            2nd task created
          </p>
          <p className="text-gray-500 text-sm flex items-center gap-2">
            Sub Task of{" "}
            <span className="inline-block bg-[#a3e634] rounded-full w-3 h-3"></span>
            <span className="text-gray-500 font-medium">TEA-7</span>{" "}
            <span className="text-gray-950">1st task created</span>
          </p>
        </div>
        <button
          onClick={onNewSubtask}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-base font-medium flex items-center gap-2"
        >
          <FiPlus className="w-5 h-5 text-white" /> New Sub-task
        </button>
      </div>

      <div className="px-6 mt-4 space-y-3">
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

            {/* Bottom Section with Attach Button */}
            <div className="w-full py-2 px-3.5 flex items-center justify-between">
              <label className="bg-gray-100 p-1.5 rounded-lg hover:bg-gray-200 cursor-pointer">
                <AttachSVGComponent />
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  multiple
                />
              </label>
            </div>
          </div>
        ) : (
          <div
            onClick={handleSummaryClick}
            className="flex-1 text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none pb-2 cursor-pointer min-h-6"
          >
            {existingSummary || (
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
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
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
