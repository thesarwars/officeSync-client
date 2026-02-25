"use client";

import { useGetNotificationSettingsQuery } from "@/lib/api/settingsApi";
import { ImSpinner2 } from "react-icons/im";
import NotificationForm from "./NotificationForm";

const NotificationSettingsComponent = () => {
  const { data: settingsData, isLoading: isFetching } = useGetNotificationSettingsQuery({});

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <ImSpinner2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return <NotificationForm initialData={settingsData?.data} />;
};

export default NotificationSettingsComponent;
