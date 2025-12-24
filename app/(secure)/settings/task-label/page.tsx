"use client";

import React from "react";
import ReusableLabelComponent from "@/components/shared/Labels/ReusableLabelComponent";
import {
  useGetTaskLabelsQuery,
  useCreateTaskLabelMutation,
  useUpdateTaskLabelMutation,
  useDeleteTaskLabelMutation,
} from "@/lib/api/settingsApi";

const TaskLabelPage = () => {
  return (
    <ReusableLabelComponent
      title="Task Labels"
      useGetLabelsQuery={useGetTaskLabelsQuery}
      useCreateLabelMutation={useCreateTaskLabelMutation}
      useUpdateLabelMutation={useUpdateTaskLabelMutation}
      useDeleteLabelMutation={useDeleteTaskLabelMutation}
    />
  );
};

export default TaskLabelPage;