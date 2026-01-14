import React, { useState, useRef } from "react";

import { useUploadFileMutation } from "@/lib/api/fileApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ResourcesComponentProps {
  source?: string;
  projectId?: string;
  taskId?: string;
}

const ResourcesComponent = ({ source, projectId, taskId }: ResourcesComponentProps) => {
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [showActions, setShowActions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setShowActions(selectedFile !== null || url.length > 0);
  };

  const handleSave = async () => {
    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (source) formData.append("source", source);
    if (projectId) formData.append("projectId", projectId);
    if (taskId) formData.append("taskId", taskId);

    try {
      await uploadFile(formData).unwrap();
      toast.success("File uploaded successfully");
      handleCancel();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload file");
    }
  };

  const handleCancel = () => {
    setUrl("");
    setFile(null);
    setShowActions(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="px-4 pb-4 pt-3 space-y-3">
      {/* <div className="space-y-2">
        <div className="relative">
          <FaPlus
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={14}
          />
          <input
            type="text"
            placeholder="Enter Document URL"
            value={url}
            onChange={handleUrlChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div> */}

      <div className="space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
          disabled={isUploading}
        />
        <label
          htmlFor="file-upload"
          className={`w-full px-4 py-5 border border-dashed border-gray-300 rounded-lg transition-colors text-gray-600 text-sm cursor-pointer flex items-center justify-center ${isUploading ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"}`}
        >
          {isUploading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Uploading...</span>
            </div>
          ) : (
            "Upload a Document"
          )}
        </label>

        {file && !isUploading && (
          <div className="p-3 bg-gray-50 rounded-lg animate-in fade-in slide-in-from-top-1">
            <p className="text-sm text-gray-700 font-medium truncate">{file.name}</p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024).toFixed(1)} KB
            </p>
          </div>
        )}
      </div>

      {showActions && (
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSave}
            disabled={isUploading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          >
            {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save
          </button>
          <button
            onClick={handleCancel}
            disabled={isUploading}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default ResourcesComponent;
