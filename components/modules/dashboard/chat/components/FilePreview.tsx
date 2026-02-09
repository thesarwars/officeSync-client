import React from "react";
import { X, FileIcon } from "lucide-react";
import Image from "next/image";

interface FilePreviewProps {
    files: File[];
    onRemove: (index: number) => void;
}

const FilePreview: React.FC<FilePreviewProps> = ({ files, onRemove }) => {
    if (files?.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 px-4 py-2 bg-gray-50 border-t border-gray-100 max-h-32 overflow-y-auto">
            {files?.map((file, index) => {
                const isImage = file?.type.startsWith("image/");
                return (
                    <div key={index} className="relative group flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                        {isImage ? (
                            <div className="w-8 h-8 relative rounded overflow-hidden">
                                <Image
                                    src={URL.createObjectURL(file)}
                                    alt="Preview"
                                    width={28}
                                    height={28}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ) : (
                            <FileIcon size={20} className="text-blue-500 shrink-0" />
                        )}
                        <span className="text-xs text-gray-600 truncate max-w-[100px]">{file?.name}</span>
                        <button
                            onClick={() => onRemove(index)}
                            className="bg-red-500 text-white rounded-full p-0.5 transition-opacity absolute -top-1.5 -right-1.5 shadow-sm hover:bg-red-600"
                        >
                            <X size={10} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default FilePreview;
