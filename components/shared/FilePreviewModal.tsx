import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import { AiOutlineDownload } from "react-icons/ai";
import { Loader2 } from "lucide-react";
import { useViewFileQuery } from "@/lib/api/fileApi";
import { FileItem } from "@/types/FileUpload/FileUploadType";

interface FilePreviewModalProps {
  file: FileItem | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  isOpen,
  onClose,
  onDownload,
}) => {
  // Use the query hook directly with skip
  const { data: blobData, isLoading, isError } = useViewFileQuery(file?.id || "", {
    skip: !isOpen || !file,
  });

 
  const objectUrl = useMemo(() => {
    if (blobData && isOpen) {
      const url = URL.createObjectURL(blobData as Blob);
      
      // Cleanup function 
      return url;
    }
    return null;
  }, [blobData, isOpen]);


  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);


  if (typeof window === 'undefined') return null;
  if (!isOpen || !file) return null;

  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf";

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-5xl h-[80vh] bg-white rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white z-10">
          <div className="flex flex-col min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 truncate" title={file?.name}>
              {file?.name}
            </h2>
            <span className="text-xs text-gray-500 uppercase font-medium">
              {file?.type.split("/")[1] || "file"}
            </span>
          </div>
          <div className="flex items-center gap-3">
             <button
              onClick={() => onDownload(file)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            >
              <AiOutlineDownload className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
            >
              <IoClose className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-gray-50 overflow-auto flex items-center justify-center p-4">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <p className="text-sm text-gray-500 font-medium">Loading preview...</p>
            </div>
          ) : isError ? (
            <div className="text-center">
              <p className="text-red-500 mb-2 font-medium">Failed to load preview</p>
              <p className="text-sm text-gray-500">You can still download the file to view it.</p>
            </div>
          ) : objectUrl ? (
            <>
              {isImage && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <Image 
                    src={objectUrl} 
                    alt={file?.name} 
                    fill
                    className="object-contain rounded-lg shadow-sm bg-white" 
                    unoptimized
                  />
                </div>
              )}
              {isPdf && (
                <iframe 
                  src={objectUrl} 
                  className="w-full h-full rounded-lg border border-gray-200 bg-white"
                  title={file?.name}
                />
              )}
              {!isImage && !isPdf && (
                <div className="text-center p-8 bg-white rounded-xl border border-gray-200 shadow-sm max-w-sm">
                   <p className="text-gray-600 mb-4">Inline preview is not available for this file type.</p>
                   <button
                    onClick={() => onDownload(file)}
                    className="w-full justify-center flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <AiOutlineDownload className="w-5 h-5" />
                    <span>Download to View</span>
                  </button>
                </div>
              )}
            </>
          ) : (
             <div className="text-center">
              <p className="text-gray-500">Preparing preview...</p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FilePreviewModal;