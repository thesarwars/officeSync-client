"use client";

import MobileSettingsMenu from "@/components/modules/dashboard/settings/MobileSettingsMenu";
import ProfilePage from "./profile/page";

export default function SettingsPage() {
  return (
    <>
      {/* Mobile: Show Settings Menu */}
      <div className="lg:hidden">
        <div className="px-4 py-4 border-b border-gray-200 ">
          <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
        </div>
        <MobileSettingsMenu />
      </div>

      {/* Desktop: Show Profile Page */}
      <div className="hidden lg:block">
        <ProfilePage />
      </div>
    </>
  );
}
