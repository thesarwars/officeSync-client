"use client";

import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import { LuPlus } from "react-icons/lu";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import ProjectGuestRow from "./ProjectGuestRow";
import InviteGuestModal from "@/components/modules/dashboard/settings/Members/Guests/InviteGuestModal";
import { useListGuestsQuery, useRevokeGuestMutation } from "@/lib/api/guestsApi";
import { useRole } from "@/hooks/useRole";
import { ProjectGuest } from "./types";

interface GuestsSectionProps {
  projectId?: string;
}

const GuestsSection = ({ projectId }: GuestsSectionProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAdminOrOwner, isGuest } = useRole();

  // Skipped for guests: `GET /guests` is not `@GuestReadable`, so GuestScopeGuard denies it
  // outright — a guest enumerating the workspace's other guests would disclose across the
  // project scopes EPIC-02 exists to keep separate. This panel renders on every project page,
  // so without the skip each guest spent one guaranteed 403 per project view, and the section
  // silently showed an empty guest list (`rawGuests` defaults to `[]`) as though the project
  // had none — which is a different fact from "you cannot see this".
  const { data: rawGuests = [] } = useListGuestsQuery(projectId ? { projectId } : undefined, {
    skip: !projectId || isGuest,
  });
  const [revokeGuest] = useRevokeGuestMutation();

  const [cancelGuest, setCancelGuest] = useState<ProjectGuest | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // The project panel shows only what this scope needs (id/name/email/status).
  const guests: ProjectGuest[] = rawGuests.map((g) => ({
    id: g.id,
    name: g.name,
    email: g.email,
    invitedAt: g.invitedAt,
    status: g.status,
  }));
  const guestsCount = guests.length;

  const handleResend = (guest: ProjectGuest) => {
    setResendingId(guest.id);
    toast.message("Guests sign in from the guest sign-in page — no resend needed.");
    setResendingId(null);
  };

  const handleConfirmCancel = async () => {
    if (!cancelGuest || !projectId) return;
    try {
      // Revoke only this project's access for the guest.
      await revokeGuest({ userId: cancelGuest.id, projectId }).unwrap();
      toast.success("Guest removed from project");
    } catch {
      toast.error("Could not remove guest. Please try again.");
    } finally {
      setCancelGuest(null);
    }
  };

  // Hidden outright for a guest rather than rendered empty. With the query skipped above,
  // `guestsCount` is 0 for them — and a "Guests 0" header on a project that has several is a
  // claim about the project, not about their access. Same treatment the Emails tab and the
  // member sidebar chrome already get.
  if (isGuest) return null;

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

      {isOpen && (
        <div className="pb-4">
          {isAdminOrOwner && projectId && (
            <div className="px-4 pb-2">
              <button
                onClick={() => setIsInviteOpen(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                <LuPlus className="w-4 h-4" /> Invite guest
              </button>
            </div>
          )}
          {guestsCount === 0 ? (
            <div className="px-4 text-sm text-gray-500">No guests</div>
          ) : (
            <div className="px-2 space-y-1">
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
          )}
        </div>
      )}

      {/* Invite scoped to this project */}
      <InviteGuestModal
        key={isInviteOpen ? "panel-invite-open" : "panel-invite-closed"}
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        lockedProjectId={projectId}
      />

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
