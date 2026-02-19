"use client";
import React from "react";
import { FiFile, FiDownload } from "react-icons/fi";
import { useGetFileDataByIdQuery, useLazyViewFileQuery } from "@/lib/api/fileApi";
import { Loader2 } from "lucide-react";

interface AuthenticatedFileProps {
    id: string;
    className?: string;
    showDownloadIcon?: boolean;
}

const AuthenticatedFile: React.FC<AuthenticatedFileProps> = ({ 
    id, 
    className = "", 
    showDownloadIcon = true 
}) => {
    const { data: fileData, isLoading, isError } = useGetFileDataByIdQuery(id);
    const [triggerView, { isFetching: isDownloading }] = useLazyViewFileQuery();

    const handleDownload = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const result = await triggerView(id).unwrap();
            const blob = result as Blob;
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileData?.originalName || 'file-attachment';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error("Failed to download file:", error);
        }
    };

    if (isLoading) {
        return (
            <div className={`flex items-center gap-2 p-2 bg-gray-50 rounded animate-pulse ${className}`}>
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                <div className="h-3 w-24 bg-gray-200 rounded" />
            </div>
        );
    }

    if (isError || !fileData) {
        return (
            <div className={`flex items-center gap-2 p-2 bg-red-50 text-red-500 rounded text-xs ${className}`}>
                <FiFile size={16} />
                <span>Error loading file</span>
            </div>
        );
    }

    return (
        <div 
            onClick={handleDownload}
            className={`flex items-center justify-between gap-2 p-2 hover:bg-black/5 transition-colors text-xs cursor-pointer rounded border border-black/5 ${className}`}
        >
            <div className="flex items-center gap-2 overflow-hidden">
                <FiFile size={16} className="shrink-0 text-gray-500" />
                <span className="truncate" title={fileData?.originalName}>
                    {fileData?.originalName}
                </span>
            </div>
            {showDownloadIcon && (
                <div className="shrink-0 text-gray-400">
                    {isDownloading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                        <FiDownload size={14} />
                    )}
                </div>
            )}
        </div>
    );
};

export default AuthenticatedFile;
