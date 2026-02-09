import React, { useEffect, useMemo } from "react";
import { X, Download, FileIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { useGetFileDataByIdQuery, useViewFileQuery } from "@/lib/api/fileApi";

interface FilePreviewModalProps {
    fileId: string;
    onClose: () => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ fileId, onClose }) => {
    const { data: fileData, isLoading: isLoadingMeta } = useGetFileDataByIdQuery(fileId);
    const { data: blobData, isLoading: isLoadingBlob, isError } = useViewFileQuery(fileId);

    const isImage = fileData?.mimeType?.startsWith("image/") || /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(fileData?.originalName || "");
    const isVideo = fileData?.mimeType?.startsWith("video/") || /\.(mp4|webm|ogg)$/i.test(fileData?.originalName || "");
    const isAudio = fileData?.mimeType?.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac)$/i.test(fileData?.originalName || "");

    // Derive the object URL directly from blobData using useMemo
    const objectUrl = useMemo(() => {
        if (blobData) {
            return URL.createObjectURL(blobData as Blob);
        }
        return null;
    }, [blobData]);

    // Cleanup effect - only runs when objectUrl changes or component unmounts
    useEffect(() => {
        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [objectUrl]);

    if (typeof document === "undefined") return null;

    const isLoading = isLoadingMeta || isLoadingBlob;

    return createPortal(
        <div 
            className="fixed inset-0 z-[10000] bg-black/90 flex flex-col animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div className="flex items-center justify-between p-4 text-white">
                <span className="text-sm font-medium truncate max-w-xs">
                    {fileData?.originalName || "Attachment Preview"}
                </span>
                <div className="flex items-center gap-4" onClick={e => e.stopPropagation()}>
                    {objectUrl && (
                        <a 
                            href={objectUrl} 
                            download={fileData?.originalName}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors"
                            title="Download"
                        >
                            <Download size={20} />
                        </a>
                    )}
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-4 md:p-12 overflow-hidden">
                <div 
                    className="relative w-full h-full flex items-center justify-center"
                    onClick={e => e.stopPropagation()}
                >
                    {isLoading ? (
                        <div className="flex flex-col items-center gap-4 text-white">
                            <Loader2 className="w-10 h-10 animate-spin opacity-50" />
                            <p className="text-sm opacity-50">Loading preview...</p>
                        </div>
                    ) : isError ? (
                        <div className="text-white text-center">
                            <p className="text-lg font-semibold">Failed to load preview</p>
                            <p className="text-sm opacity-60">The file might be unavailable or you don&apos;t have permission.</p>
                        </div>
                    ) : isImage && objectUrl ? (
                        <div className="relative w-full h-[80vh]">
                            <Image 
                                src={objectUrl} 
                                alt={fileData?.originalName || "Attachment"} 
                                fill
                                className="object-contain shadow-2xl rounded-lg"
                                priority
                                unoptimized
                            />
                        </div>
                    ) : isVideo && objectUrl ? (
                        <video 
                            src={objectUrl} 
                            controls 
                            autoPlay
                            className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
                        />
                    ) : isAudio && objectUrl ? (
                        <div className="bg-white rounded-xl p-12 flex flex-col items-center gap-6 shadow-2xl min-w-[400px]">
                            <div className="w-24 h-24 bg-blue-50 rounded-2xl flex items-center justify-center">
                                <FileIcon size={48} className="text-blue-600" />
                            </div>
                            <div className="text-center w-full">
                                <p className="text-gray-900 font-semibold text-lg mb-4">
                                    {fileData?.originalName || "Audio File"}
                                </p>
                                <audio 
                                    src={objectUrl} 
                                    controls 
                                    autoPlay
                                    className="w-full"
                                />
                            </div>
                            <a 
                                href={objectUrl} 
                                download={fileData?.originalName}
                                className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                            >
                                <Download size={18} />
                                Download File
                            </a>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl p-12 flex flex-col items-center gap-6 shadow-2xl">
                            <div className="w-24 h-24 bg-blue-50 rounded-2xl flex items-center justify-center">
                                <FileIcon size={48} className="text-blue-600" />
                            </div>
                            <div className="text-center">
                                <p className="text-gray-900 font-semibold text-lg">
                                    {fileData?.originalName || "Document Preview Not Available"}
                                </p>
                                <p className="text-gray-500 text-sm mt-1">Please download the file to view its contents.</p>
                            </div>
                            {objectUrl && (
                                <a 
                                    href={objectUrl} 
                                    download={fileData?.originalName}
                                    className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                                >
                                    <Download size={18} />
                                    Download File
                                </a>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default FilePreviewModal;
