"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { removeUser } from "@/lib/slice/userSlice";
import { resetIntegration } from "@/lib/slice/integrationRedirectSlice";
// import { useRouter } from "next/navigation";
import { RxAvatar } from "react-icons/rx";
import { clearSession } from "@/helpers/sessionHelper";
import { IconButton } from "./IconButton";

export const ProfileDropdown = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  // const router = useRouter();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
      if (isLoggingOut) return; 
    
    try {
      setIsLoggingOut(true);
      await clearSession();
      dispatch(removeUser());
      dispatch(resetIntegration());
      // router.push("/login");
      
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="relative" ref={profileDropdownRef}>
      <IconButton
        isProfile
        imageSrc={user?.avatarUrl || undefined}
        fallbackLabel={user?.displayName || user?.email}
        IconComponent={RxAvatar}
        onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
        isActive={isProfileDropdownOpen}
      />

      {isProfileDropdownOpen && (
        <div className="absolute right-0 top-14 w-56 bg-white border border-gray-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] z-50 py-2 animate-in fade-in zoom-in duration-200">
          <div className="px-4 py-3 border-b border-gray-50 flex flex-col gap-0.5">
             <p className="text-sm font-bold text-gray-900 truncate">{user?.displayName}</p>
             <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
          </div>
          
          <Link href="/settings/profile" onClick={() => setIsProfileDropdownOpen(false)}>
            <div className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-blue-600 cursor-pointer transition-colors">
              My Profile
            </div>
          </Link>
          
          {/* <Link href="/settings/account" onClick={() => setIsProfileDropdownOpen(false)}>
            <div className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-blue-600 cursor-pointer transition-colors">
              Account Settings
            </div>
          </Link> */}

          <div className="mx-2 my-1 border-t border-gray-50"></div>
          
          <div
            className={`px-4 py-2.5 text-sm font-bold transition-colors ${
              isLoggingOut 
                ? "text-gray-400 cursor-not-allowed bg-gray-50" 
                : "text-red-500 hover:bg-red-50 cursor-pointer"
            }`}
            onClick={handleLogout}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </div>
        </div>
      )}
    </div>
  );
};
