"use client";
import React, { useState } from "react";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";

type NotificationKey = "newComments" | "workspacePlan";

interface NotificationState {
  newComments: boolean;
  workspacePlan: boolean;
}

const NotificationPage = () => {
  const [notifications, setNotifications] = useState<NotificationState>({
    newComments: true,
    workspacePlan: true,
  });

  const toggleNotification = async (key: NotificationKey) => {
    const newValue = !notifications[key];

    setNotifications((prev) => ({
      ...prev,
      [key]: newValue,
    }));

    // Future API call will go here
    console.log(`Toggle ${newValue ? "ON" : "OFF"} - ${key}`);
  };

  return (
    <>
      <MobileBackButton title="Notification" />

      <div className="flex flex-col p-4 lg:p-6 ">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6">
          Notification
        </h1>

        <div className="space-y-6 mb-4">
          {/* New Comments on Files */}
          <div className="flex flex-col items-start ">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleNotification("newComments")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.newComments ? "bg-blue-600" : "bg-gray-300"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.newComments
                      ? "translate-x-6"
                      : "translate-x-1"
                      }`}
                  />
                </button>
                <span className="text-base font-medium text-gray-950">
                  New Comments on Files
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500 ">
                Receive notifications when someone comments a file you&apos;ve
                uploaded or commented
              </p>
            </div>
          </div>

          {/* Workspace Plan Renewal */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleNotification("workspacePlan")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.workspacePlan ? "bg-blue-600" : "bg-gray-300"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.workspacePlan
                      ? "translate-x-6"
                      : "translate-x-1"
                      }`}
                  />
                </button>
                <span className="text-base font-medium text-gray-950">
                  Workspace Plan Renewal
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500 ">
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

export default NotificationPage;
