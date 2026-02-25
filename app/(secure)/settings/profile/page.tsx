"use client";

import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import ProfileComponent from "@/components/modules/dashboard/settings/Profile/ProfileComponent";
import { Suspense } from "react";

const ProfilePage = () => {
  return (
    <div className="flex flex-col gap-6 pb-24">
      <MobileBackButton title="Profile Settings" />
      <ProfileComponent />
    </div>
  );
};

const ProfilePageWithSuspense = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfilePage />
    </Suspense>
  );
};

export default ProfilePageWithSuspense;

