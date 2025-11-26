import React, { useState, useRef } from "react";
import { FaPlus } from "react-icons/fa6";

const ResourcesComponent = () => {
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [showActions, setShowActions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    setShowActions(e.target.value.length > 0 || file !== null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setShowActions(selectedFile !== null || url.length > 0);
  };

  const handleSave = () => {
    console.log("Saving resource:", { url, file });
    // Future API call will go here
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
      <div className="space-y-2">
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
      </div>

      <div className="space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="w-full px-4 py-5 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 text-sm cursor-pointer flex items-center justify-center"
        >
          Upload a Document
        </label>

        {file && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700">Selected: {file.name}</p>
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
  );
};

export default ResourcesComponent;
