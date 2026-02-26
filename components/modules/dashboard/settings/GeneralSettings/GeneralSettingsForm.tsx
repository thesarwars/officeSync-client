"use client";
import React, { useState } from "react";
import { useUpdateGeneralSettingsMutation } from "@/lib/api/settingsApi";
import { toast } from "sonner";
import { ImSpinner2 } from "react-icons/im";

type SettingKey = "showUniqueTaskId" | "showTeamIdentifier";

interface SettingsState {
  showUniqueTaskId: boolean;
  showTeamIdentifier: boolean;
}

interface ApiGeneralSettings {
  showTaskId?: boolean;
  showTeamIdentifier?: boolean;
  defaultProjectView?: string;
  defaultTaskView?: string;
}

interface GeneralSettingsFormProps {
  initialData: ApiGeneralSettings | undefined;
}

const GeneralSettingsForm = ({ initialData }: GeneralSettingsFormProps) => {
  const [updateSettings, { isLoading: isUpdating }] = useUpdateGeneralSettingsMutation();

  const [settings, setSettings] = useState<SettingsState>(() => ({
    showUniqueTaskId: initialData?.showTaskId ?? true,
    showTeamIdentifier: initialData?.showTeamIdentifier ?? true,
  }));

  const toggleSetting = (key: SettingKey) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    try {
      await updateSettings({
        showTaskId: settings.showUniqueTaskId,
        showTeamIdentifier: settings.showTeamIdentifier,
      }).unwrap();
      toast.success("General settings updated successfully");
    } catch {
      toast.error("Failed to update general settings");
    }
  };

  return (
    <div className="flex flex-col p-4 lg:p-6">
      <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6">General</h1>

      <div className="space-y-4 mb-4">
        {/* Show/Hide Unique Task ID */}
        <div className="flex flex-col items-start">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleSetting("showUniqueTaskId")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.showUniqueTaskId ? "bg-blue-600" : "bg-gray-300"
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.showUniqueTaskId
                      ? "translate-x-6"
                      : "translate-x-1"
                    }`}
                />
              </button>
              <span className="text-base font-medium text-gray-950">
                Show/Hide Unique Task ID
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Show or hide unique task IDs across the workspace
            </p>
          </div>
        </div>

        {/* Show/Hide Team Identifier Key */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleSetting("showTeamIdentifier")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.showTeamIdentifier ? "bg-blue-600" : "bg-gray-300"
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.showTeamIdentifier
                      ? "translate-x-6"
                      : "translate-x-1"
                    }`}
                />
              </button>
              <span className="text-base font-medium text-gray-950">
                Show/Hide Team Identifier Key
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Show or hide team identifier keys in the UI
            </p>
          </div>
        </div>
      </div>

      <div>
        <button
          onClick={handleSave}
          disabled={isUpdating}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium px-6 py-2 rounded-md transition-colors flex items-center justify-center gap-2"
        >
          {isUpdating && <ImSpinner2 className="w-4 h-4 animate-spin text-white" />}
          Save
        </button>
      </div>
    </div>
  );
};

export default GeneralSettingsForm;
