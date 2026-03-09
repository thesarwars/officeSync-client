"use client";

import dynamic from "next/dynamic";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import ProfileSkeleton from "@/components/modules/dashboard/settings/Profile/ProfileSkeleton";
import { Suspense } from "react";



const ProfileComponent = dynamic(
  () => import("@/components/modules/dashboard/settings/Profile/ProfileComponent"),
  { ssr: false }
);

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
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfilePage />
    </Suspense>
  );
};

export default ProfilePageWithSuspense;
