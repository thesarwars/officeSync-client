"use client";

import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import ProjectGuestRow from "./ProjectGuestRow";
import { mockProjectGuests } from "./mockProjectGuests";
import { ProjectGuest } from "./types";

const GuestsSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Mock data lives in local state so cancel removes rows. Swap for an API query later.
  const [guests, setGuests] = useState<ProjectGuest[]>(mockProjectGuests);
  const [cancelGuest, setCancelGuest] = useState<ProjectGuest | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const guestsCount = guests.length;

  const handleResend = (guest: ProjectGuest) => {
    setResendingId(guest.id);
    // TODO: call resend-invite API. Mock feedback for now.
    toast.success(`Invitation resent to ${guest.email}`);
    setResendingId(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelGuest) return;
    setGuests((prev) => prev.filter((g) => g.id !== cancelGuest.id));
    toast.success("Invitation canceled");
    setCancelGuest(null);
  };

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">Guests</span>
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
            {guestsCount}
          </span>
        </div>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>

      {isOpen &&
        (guestsCount === 0 ? (
          <div className="p-4 text-sm text-gray-500">No guests</div>
        ) : (
          <div className="px-2 pb-4 space-y-1">
            {guests.map((guest) => (
              <ProjectGuestRow
                key={guest.id}
                guest={guest}
                onResend={handleResend}
                onCancel={setCancelGuest}
                isResending={resendingId === guest.id}
              />
            ))}
          </div>
        ))}

      {/* Cancel invitation confirmation */}
      <DeleteConfirmationModal
        isOpen={!!cancelGuest}
        onClose={() => setCancelGuest(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Invitation"
        message={`Are you sure you want to cancel the invitation for "${cancelGuest?.email}"? They will no longer be able to join using this link.`}
        confirmButtonName="Cancel"
      />
    </div>
  );
};

export default GuestsSection;
