"use client";
import React, { useRef } from "react";
import { IoAttach } from "react-icons/io5";

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
}

const FileUpload = ({ onFileSelect }: FileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFileSelect(files);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="p-2 hover:bg-gray-100 rounded-md"
        title="Attach files"
      >
        <IoAttach className="w-4 h-4 text-gray-600" />
      </button>
    </>
  );
};

export default FileUpload;
