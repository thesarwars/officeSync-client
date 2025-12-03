"use client";
import React, { useState } from "react";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";

type SettingKey = "showUniqueTaskId" | "showTeamIdentifier";

interface SettingsState {
  showUniqueTaskId: boolean;
  showTeamIdentifier: boolean;
}

const GeneralPage = () => {
  const [settings, setSettings] = useState<SettingsState>({
    showUniqueTaskId: true,
    showTeamIdentifier: true,
  });

  const toggleSetting = async (key: SettingKey) => {
    const newValue = !settings[key];

    setSettings((prev) => ({
      ...prev,
      [key]: newValue,
    }));

    // Future API call will go here
    console.log(`Toggle ${newValue ? "ON" : "OFF"} - ${key}`);
  };

  return (
    <>
      <MobileBackButton title="General" />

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
                Receive notifications when someone comments a file you&apos;ve
                uploaded or commented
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
                Receive notifications when your workspace plan renews
              </p>
            </div>
          </div>
        </div>

        <div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-md transition-colors">
            Save
          </button>
        </div>
      </div>
    </>
  );
};

export default GeneralPage;
