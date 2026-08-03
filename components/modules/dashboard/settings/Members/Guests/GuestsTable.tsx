"use client";

import React from "react";
import { GoArrowDown } from "react-icons/go";
import { LuUsers } from "react-icons/lu";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Guest } from "./types";
import GuestRow from "./GuestRow";
import { describeListError } from "@/lib/api/queryError";

interface GuestsTableProps {
  guests: Guest[];
  isLoading: boolean;
  isError: boolean;
  /**
   * The failed read's HTTP status, so a `403` reads as "you are not allowed to see this"
   * rather than as a transient fault, and does not offer a Retry that cannot succeed.
   */
  errorStatus?: number;
  searchQuery: string;
  hasActiveFilter?: boolean;
  onResend: (guest: Guest) => void;
  onCancel: (guest: Guest) => void;
  resendingId: string | null;
  onRetry?: () => void;
}

const GRID = "grid grid-cols-[1.6fr_2fr_0.8fr_1.4fr_0.9fr_1fr_0.5fr] gap-4";

const GuestsTable = ({
  guests,
  isLoading,
  isError,
  errorStatus,
  searchQuery,
  hasActiveFilter,
  onResend,
  onCancel,
  resendingId,
  onRetry,
}: GuestsTableProps) => {
  return (
    <div className="w-full bg-white overflow-x-auto min-h-[400px]">
      <div className="min-w-[920px]">
        {/* Header */}
        <div
          className={`${GRID} px-6 py-4 border-b border-gray-200`}
        >
          <div className="flex items-center gap-1 text-sm font-medium text-gray-950">
            Name <GoArrowDown className="w-4 h-4" />
          </div>
          <div className="text-sm font-medium text-gray-950">Email</div>
          <div className="text-sm font-medium text-gray-950">Role</div>
          <div className="text-sm font-medium text-gray-950">Projects</div>
          <div className="text-sm font-medium text-gray-950">Status</div>
          <div className="text-sm font-medium text-gray-950">Invited at</div>
          <div className="text-sm font-medium text-gray-950 text-right">
            Actions
          </div>
        </div>

        {/* Body */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <LoadingSpinner className="w-8 h-8 text-blue-600" />
            <span className="text-sm font-medium text-gray-500">
              Loading guests...
            </span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-4">
            <p className="text-sm text-red-500">
              {describeListError({ status: errorStatus }, "guests")}
            </p>
            {/* No Retry on a 403 — the request is not going to start succeeding, and a button
                that re-fails on every press reads as a broken page rather than a denied one. */}
            {onRetry && errorStatus !== 403 && (
              <button
                onClick={onRetry}
                className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                Retry
              </button>
            )}
          </div>
        ) : guests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
              <LuUsers className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-700">No guests found</p>
            <p className="text-sm text-gray-500">
              {searchQuery || hasActiveFilter
                ? "Try adjusting your search or filters."
                : "Invite a guest to give them limited project access."}
            </p>
          </div>
        ) : (
          guests.map((guest, index) => (
            <GuestRow
              key={guest.id}
              guest={guest}
              index={index}
              onResend={onResend}
              onCancel={onCancel}
              isResending={resendingId === guest.id}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default GuestsTable;
