"use client";
import React from "react";
import { useGetGeneralSettingsQuery } from "@/lib/api/settingsApi";
import { ImSpinner2 } from "react-icons/im";
import GeneralSettingsForm from "./GeneralSettingsForm";

const GeneralSettingsComponent = () => {
  const { data: settingsData, isLoading: isFetching } = useGetGeneralSettingsQuery({});

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <ImSpinner2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return <GeneralSettingsForm initialData={settingsData?.data} />;
};

export default GeneralSettingsComponent;
