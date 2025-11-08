import SettingsSidebar from "@/components/modules/dashboard/settings/SettingsSidebar";
import React from "react";

const SettingsLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className=" h-full bg-gray-50 w-[1111px]">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 mb-4">Settings</h1>
      </div>
      <div className="flex gap-4">
        {/* Settings Sidebar */}
        <SettingsSidebar />

        {/* Settings Content */}
        <div className="flex-1 overflow-y-auto h-[800px] w-[850px] bg-white rounded-lg p-6 ">
          {children}
        </div>
      </div>
    </div>
  );
};

export default SettingsLayout;
