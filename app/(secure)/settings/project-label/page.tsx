"use client";

import React from "react";
import ReusableLabelComponent from "@/components/shared/Labels/ReusableLabelComponent";
import {
  useGetProjectLabelsQuery,
  useCreateProjectLabelMutation,
  useUpdateProjectLabelMutation,
  useDeleteProjectLabelMutation,
} from "@/lib/api/settingsApi";

const ProjectLabelPage = () => {
  return (
    <ReusableLabelComponent
      title="Project Labels"
      useGetLabelsQuery={useGetProjectLabelsQuery}
      useCreateLabelMutation={useCreateProjectLabelMutation}
      useUpdateLabelMutation={useUpdateProjectLabelMutation}
      useDeleteLabelMutation={useDeleteProjectLabelMutation}
    />
  );
};

export default ProjectLabelPage;
