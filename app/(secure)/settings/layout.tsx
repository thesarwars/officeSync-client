import SettingsSidebar from "@/components/modules/dashboard/settings/SettingsSidebar";
import React from "react";

const SettingsLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 ">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
      </div>
      <div className="flex gap-4">
        {/* Settings Sidebar */}
        <SettingsSidebar />

        {/* Settings Content */}
        <div className="flex-1 min-w-0 bg-white rounded-lg overflow-x-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default SettingsLayout;
