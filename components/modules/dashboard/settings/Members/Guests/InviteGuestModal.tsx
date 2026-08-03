"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { toast } from "sonner";
import MultiSelectProjectDropdown from "./MultiSelectProjectDropdown";
import { useInviteGuestMutation } from "@/lib/api/guestsApi";
import { showEntitlementToast } from "@/lib/utils/entitlementMessages";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

/** Optional: a project this modal is scoped to (from the project Guests panel). */
interface InviteGuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  lockedProjectId?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const InviteGuestModal = ({ isOpen, onClose, lockedProjectId }: InviteGuestModalProps) => {
  // Parent remounts via `key` on each open, so plain initial state is fine.
  const [email, setEmail] = useState("");
  const [projectIds, setProjectIds] = useState<string[]>(lockedProjectId ? [lockedProjectId] : []);
  const [errors, setErrors] = useState<{ email?: string; projects?: string }>({});
  const [inviteGuest, { isLoading }] = useInviteGuestMutation();

  if (!isOpen || typeof document === "undefined") return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: { email?: string; projects?: string } = {};
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (projectIds.length === 0) {
      nextErrors.projects = "Select at least one project.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await inviteGuest({ email: email.trim(), projectIds }).unwrap();
      toast.success("Guest invited");
      onClose();
    } catch (err) {
      // Plan-limit blocks (e.g. guests disabled on Free) get the mapped upgrade toast.
      if (showEntitlementToast(err)) return;
      const message =
        (err as { data?: { message?: string } })?.data?.message ??
        "Could not invite the guest. Please try again.";
      toast.error(message);
    }
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-gray-200 shadow-xl overflow-visible animate-in fade-in zoom-in duration-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-gray-950">Invite Guest</h2>
            <p className="text-sm text-gray-500">
              Guests get limited access to the projects you choose.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="guest@example.com"
              className={`w-full h-11 px-3.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none transition-colors ${
                errors.email
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-200 focus:border-blue-500"
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Projects <span className="text-red-500">*</span>
            </label>
            <MultiSelectProjectDropdown
              value={projectIds}
              onChange={(ids) => {
                setProjectIds(ids);
                if (errors.projects)
                  setErrors((p) => ({ ...p, projects: undefined }));
              }}
              error={errors.projects}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Role
            </label>
            <div className="w-full h-11 px-3.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-500 flex items-center">
              Guest
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-lg text-sm font-medium text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="h-11 px-5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 min-w-[110px]"
            >
              {isLoading ? <LoadingSpinner className="w-4 h-4" /> : "Send Invite"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default InviteGuestModal;
