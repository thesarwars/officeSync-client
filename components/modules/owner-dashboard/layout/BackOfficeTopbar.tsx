"use client";

import React from "react";
import { useAppSelector } from "@/lib/hook";
import { useBackofficeLogoutMutation } from "@/lib/api/backofficeApi";
import { clearBackofficeSession } from "@/helpers/backofficeSessionHelper";

// "super_admin" -> "Super Admin".
const formatRole = (role: string) =>
  role
    .split("_")
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");

// Replaces OwnerTopbar for the back office: OwnerTopbar renders ProfileDropdown and a
// /settings/profile IconButton, both backed by the customer `user` slice, which is
// empty for a staff session — neither can be reused here.
const BackOfficeTopbar = () => {
  const staff = useAppSelector((state) => state.backofficeUser.staff);
  const [backofficeLogout, { isLoading: isSigningOut }] =
    useBackofficeLogoutMutation();

  const handleSignOut = async () => {
    if (isSigningOut) return;
    try {
      // Success is 204 No Content — nothing to read from the response.
      await backofficeLogout().unwrap();
    } catch (error) {
      // A failed logout call (network error, already-expired token, etc.) must not
      // trap the operator in the panel — clear the local session regardless.
      console.error("Back-office sign out failed:", error);
    } finally {
      clearBackofficeSession();
    }
  };

  return (
    <header className="h-20 px-6 sm:pl-6 sm:pr-8 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-gray-900">Back Office</h1>

      <div className="flex items-center justify-end gap-3 relative">
        {staff && (
          <div className="flex flex-col items-end leading-tight">
            <span className="text-sm font-semibold text-gray-900">
              {staff.fullName}
            </span>
            <span className="text-xs text-gray-500">{formatRole(staff.role)}</span>
          </div>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </header>
  );
};

export default BackOfficeTopbar;
