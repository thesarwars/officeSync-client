"use client";

import React, { useState, useEffect } from "react";
import { IoNotificationsOutline, IoClose } from "react-icons/io5";

const STORAGE_KEY = "officesync_notification_choice";

export function NotificationPermissionModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Check if permission is already granted or denied
    if (typeof window === "undefined" || !("Notification" in window)) return;

    const currentPermission = Notification.permission;
    const storedChoice = localStorage.getItem(STORAGE_KEY);

    // Only show if permission is default AND they haven't made a choice in our custom modal yet
    if (currentPermission === "default" && !storedChoice) {
      // Small delay for better UX
      const timer = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAllow = async () => {
    try {
      if (!("Notification" in window)) return;

      // Handle both Promise-based and Callback-based requestPermission
      let permission: NotificationPermission;
      
      // Some older browsers don't return a promise
      const promise = window.Notification.requestPermission();
      
      if (promise && typeof promise.then === 'function') {
        permission = await promise;
      } else {
        // Fallback for older browsers
        permission = await new Promise((resolve) => {
          window.Notification.requestPermission((p) => resolve(p));
        });
      }

      // If they granted or denied, store the actual value.
      // If it returns 'default' (they just closed the browser prompt), 
      // we store 'dismissed' so we don't annoy them, but we know they didn't officially deny it.
      if (permission === "default") {
        localStorage.setItem(STORAGE_KEY, "dismissed");
      } else {
        localStorage.setItem(STORAGE_KEY, permission);
      }
      
      setShow(false);
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      setShow(false);
    }
  };

  const handleDeny = () => {
    localStorage.setItem(STORAGE_KEY, "denied");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:bottom-6 md:right-6 z-[100] md:max-w-md w-auto animate-in slide-in-from-bottom-5 duration-500">
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 p-5 md:p-6 overflow-hidden relative">
        <button 
          onClick={() => setShow(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <IoClose size={20} />
        </button>

        <div className="flex items-start gap-3 md:gap-4">
          <div className="hidden sm:block bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0">
            <IoNotificationsOutline size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 leading-tight pr-6">
              Enable Desktop Notifications
            </h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Stay updated with real-time alerts for messages and task updates even when you&apos;re on other tabs.
            </p>
            
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={handleAllow}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-4 rounded-xl transition-all active:scale-95 shadow-sm whitespace-nowrap"
              >
                Allow Notifications
              </button>
              <button
                onClick={handleDeny}
                className="sm:flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-medium py-2.5 px-4 rounded-xl transition-all"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
