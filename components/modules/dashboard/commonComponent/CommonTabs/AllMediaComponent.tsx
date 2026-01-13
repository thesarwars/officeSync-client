"use client";
import React from "react";
import SharedFileList from "@/components/shared/FileManagement/SharedFileList";
import { AllMediaComponentProps } from "@/types/FileUpload/FileUploadType";

const AllMediaComponent: React.FC<AllMediaComponentProps> = ({
  entityId,
  entityType,
}) => {
  return (
    <div className="bg-white p-4 sm:p-6">
      <SharedFileList 
        entityId={entityId} 
        entityType={entityType} 
      />
    </div>
  );
};

export default AllMediaComponent;