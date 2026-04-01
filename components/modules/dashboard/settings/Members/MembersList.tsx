import React, { useState, memo } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { UnifiedMember } from "./types";
import { useDeleteMemberMutation } from "@/lib/api/membersApi";
import { useResendInviteMutation, useCancelInviteMutation, useDeleteInviteMutation } from "@/lib/api/invitesApi";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { usePresence } from "@/hooks/usePresence";
import MemberRow from "./MemberRow";

interface MembersListProps {
  isLoading: boolean;
  isError: boolean;
  groupedMembers: Record<string, UnifiedMember[]>;
  expandedGroups: string[];
  toggleGroup: (status: string) => void;
  searchQuery: string;
  onEdit: (member: UnifiedMember) => void;
}

const MembersList = memo(({
  isLoading,
  isError,
  groupedMembers,
  expandedGroups,
  toggleGroup,
  searchQuery,
  onEdit,
}:MembersListProps) => {
  const { isUserOnline } = usePresence();
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [cancelModalId, setCancelModalId] = useState<string | null>(null);

  const [deleteMember, { isLoading: isDeleting }] = useDeleteMemberMutation();
  const [resendInvite, { isLoading: isResending }] = useResendInviteMutation();
  const [cancelInvite, { isLoading: isCanceling }] = useCancelInviteMutation();
  const [deleteInvite, { isLoading: isDeletingInvite }] = useDeleteInviteMutation();

  const handleDelete = async () => {
    if (!deleteModalId) return;
    try {
      await deleteMember(deleteModalId).unwrap();
      toast.success("Member deleted successfully");
      setDeleteModalId(null);
    } catch (err: unknown) {
      const error = err as { status?: number };
      if (error?.status === 404) {
        toast.error("Member not found.");
      } else {
        toast.error("Failed to delete member");
      }
    }
  };

  const handleResend = async (id: string) => {
    try {
      await resendInvite(id).unwrap();
      toast.success("Invitation resent successfully");
    } catch (error) {
      const err = error as { status?: number; data?: { message?: string } };
      if (err?.status === 409) {
        toast.error(err?.data?.message || "This user is already a member of your organization or belongs to another organization.");
      } else if (err?.status === 400) {
        toast.error(err?.data?.message || "Cannot resend invitation (rate limited or wrong status).");
      } else if (err?.status === 403) {
        toast.error(err?.data?.message || "You are not authorized to resend this invitation.");
      } else if (err?.status === 404) {
        toast.error(err?.data?.message || "Invitation not found.");
      } else {
        toast.error(err?.data?.message || "Failed to resend invitation");
      }
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalId) return;
    try {
      await cancelInvite(cancelModalId).unwrap();
      toast.success("Invitation canceled successfully");
      setCancelModalId(null);
    } catch (error) {
      const err = error as { status?: number; data?: { message?: string } };
      if (err?.status === 400) {
        toast.error(err?.data?.message || "Cannot cancel non-pending invitation.");
      } else if (err?.status === 404) {
        toast.error(err?.data?.message || "Invitation not found.");
      } else {
        toast.error(err?.data?.message || "Failed to cancel invitation");
      }
    }
  };
  
  const handleDeleteInvite = async (id: string) => {
    try {
      await deleteInvite(id).unwrap();
      toast.success("Invitation deleted successfully");
    } catch (error) {
      const err = error as { status?: number; data?: { message?: string } };
      if (err?.status === 404) {
        toast.error(err?.data?.message || "Invitation not found.");
      } else {
        toast.error(err?.data?.message || "Failed to delete invitation");
      }
    }
  };

  return (
    <div className="w-full bg-white overflow-x-auto min-h-[400px]">
      {isLoading ? (
        <LoadingSpinner />
      ) : isError ? (
        <div className="flex items-center justify-center h-64 text-red-500">
          Failed to load members. Please try again.
        </div>
      ) : (
        <div className="min-w-[700px]">
          {/* Table Header */}
          <div className="grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr_0.5fr] gap-4 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
              Name <GoArrowDown className="w-4 h-4" />
            </div>
            <div className="text-sm font-medium text-gray-950">Email</div>
            <div className="text-sm font-medium text-gray-950">Role</div>
            <div className="text-sm font-medium text-gray-950">Joined</div>
            <div className="text-sm font-medium text-gray-950">Status</div>
            <div className="text-sm font-medium text-gray-950 text-right">Actions</div>
          </div>

          {/* Table Body */}
          {Object.keys(groupedMembers)?.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500 border-b border-gray-200">
              <p className="text-sm">No members found</p>
              {searchQuery && (
                <p className="text-sm mt-2">Try adjusting your search or filter</p>
              )}
            </div>
          ) : (
            <>
              {Object.entries(groupedMembers)?.map(([status, members]) => (
                <div key={status}>
                  <button
                    onClick={() => toggleGroup(status)}
                    className="w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 bg-black/5 hover:bg-gray-100 transition-colors text-left"
                  >
                    <TiArrowSortedDown
                      className={`w-4 h-4 text-gray-500 transition-transform ${
                        expandedGroups.includes(status) ? "" : "-rotate-90"
                      }`}
                    />
                    <span className="text-sm font-medium text-gray-950">
                      {status} ({status === "Active" ? members.filter(m => isUserOnline(m.id)).length : members.length})
                    </span>
                  </button>

                  {expandedGroups.includes(status) &&
                    members?.map((member, index) => (
                      <MemberRow
                        key={member?.id}
                        member={member}
                        index={index}
                        onDelete={setDeleteModalId}
                        onResend={handleResend}
                        onCancel={setCancelModalId}
                        onDeleteInvite={handleDeleteInvite}
                        onEdit={onEdit}
                        isResending={isResending}
                        isCanceling={isCanceling}
                        isDeletingInvite={isDeletingInvite}
                        isOnline={isUserOnline(member?.id)}
                      />
                    ))}
                </div>
              ))}
              <DeleteConfirmationModal
                isOpen={!!deleteModalId}
                onClose={() => setDeleteModalId(null)}
                onConfirm={handleDelete}
                isLoading={isDeleting}
                title="Delete Member"
                message="Are you sure you want to delete this member? They will lose access to all projects and teams."
              />
              <DeleteConfirmationModal
                isOpen={!!cancelModalId}
                onClose={() => setCancelModalId(null)}
                onConfirm={handleConfirmCancel}
                isLoading={isCanceling}
                title="Cancel Invitation"
                message="Are you sure you want to cancel this invitation? The invitee will no longer be able to join using this link."
              />
            </>
          )}
        </div>
      )}
    </div>
  );
});

MembersList.displayName = "MembersList";

export default MembersList;
