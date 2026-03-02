import React, { useState, useEffect, useRef, useLayoutEffect, memo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";
import { HiDotsVertical } from "react-icons/hi";
import { FiEdit } from "react-icons/fi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { LuUser } from "react-icons/lu";
import { UnifiedMember } from "./types";
import { useDeleteMemberMutation } from "@/lib/api/membersApi";
import { useResendInviteMutation, useCancelInviteMutation } from "@/lib/api/invitesApi";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { AiOutlineDelete } from "react-icons/ai";
import { useRole } from "@/hooks/useRole";
import { usePresence } from "@/hooks/usePresence";

interface MembersListProps {
  isLoading: boolean;
  isError: boolean;
  groupedMembers: Record<string, UnifiedMember[]>;
  expandedGroups: string[];
  toggleGroup: (status: string) => void;
  searchQuery: string;
  onEdit: (member: UnifiedMember) => void;
}

interface MemberRowProps {
  member: UnifiedMember;
  index: number;
  onDelete: (id: string) => void;
  onResend: (id: string) => void;
  onCancel: (id: string) => void;
  onEdit: (member: UnifiedMember) => void;
  isResending: boolean;
  isCanceling: boolean;
  isOnline: boolean;
}

const MemberRow = memo(({ 
  member, 
  index, 
  onDelete, 
  onResend, 
  onCancel,
  onEdit,
  isResending,
  isCanceling,
  isOnline
}:MemberRowProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { isAdminOrOwner } = useRole();

  useLayoutEffect(() => {
    if (isMenuOpen && buttonRef.current && dropdownRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const dropdownHeight = member.status === "Active" ? 40 : 80; // Estimated heights
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;

      const shouldOpenAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

      Object.assign(dropdownRef.current.style, {
        position: "fixed",
        top: shouldOpenAbove ? `${buttonRect.top - dropdownHeight - 4}px` : `${buttonRect.bottom + 4}px`,
        left: `${buttonRect.right - 192}px`, // w-48 is 192px
        width: "192px",
        zIndex: "9999",
      });
    }
  }, [isMenuOpen, member.status]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  return (
    <div
      className={`grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr_0.5fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
        index % 2 === 1 ? "bg-black/5" : ""
      }`}
    >
      <div className="flex items-center gap-2 pl-6">
        {member?.avatarUrl ? (
          <Image
            src={member?.avatarUrl}
            alt={member?.name}
            width={32}
            height={32}
            className="rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
            <LuUser className="w-4 h-4 text-gray-500" />
          </div>
        )}
        <span
          className="text-sm text-gray-950 truncate max-w-[150px]"
          title={member?.name}
        >
          {member?.name}
        </span>
      </div>

      <div className="text-sm text-gray-950 truncate" title={member?.email}>
        {member?.email}
      </div>
      <div className="text-sm text-gray-950">{member?.role}</div>
      <div className="text-sm text-gray-950">{member?.joined}</div>

      <div className="flex items-center gap-2">
        {isOnline ? (
          <>
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-green-600 font-medium">Online</span>
          </>
        ) : (
          <span className="text-sm text-gray-500">Offline</span>
        )}
      </div>

      <div className="relative flex justify-end">
        <button
          ref={buttonRef}
          onClick={() => isAdminOrOwner && setIsMenuOpen(!isMenuOpen)}
          disabled={!isAdminOrOwner}
          className={`p-1 rounded-full transition-colors ${
            isAdminOrOwner 
              ? "hover:bg-gray-200" 
              : "cursor-not-allowed opacity-50"
          }`}
          aria-label="Actions"
        >
          <HiDotsVertical className="w-5 h-5 text-gray-500" />
        </button>

        {isAdminOrOwner && isMenuOpen &&
          createPortal(
            <div
              ref={dropdownRef}
              className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in duration-200"
            >
              {member?.status === "Active" ? (
                <>
                  <button
                    onClick={() => {
                      onEdit(member);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
                  >
                    <FiEdit className="w-4 h-4 text-gray-500" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete(member?.id);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors font-medium flex items-center gap-2 border-t border-gray-100"
                  >
                    <AiOutlineDelete className="w-4 h-4" /> Delete Member
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      onResend(member?.id);
                      setIsMenuOpen(false);
                    }}
                    disabled={isResending}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    {isResending ? "Resending..." : "Resend Invitation"}
                  </button>
                  <button
                    onClick={() => {
                      onCancel(member?.id);
                      setIsMenuOpen(false);
                    }}
                    disabled={isCanceling}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    {isCanceling ? "Canceling..." : "Cancel Invitation"}
                  </button>
                </>
              )}
            </div>,
            document.body
          )}
      </div>
    </div>
  );
});

MemberRow.displayName = "MemberRow";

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
  const [deleteModalId, setDeleteModalId] = React.useState<string | null>(null);

  const [deleteMember, { isLoading: isDeleting }] = useDeleteMemberMutation();
  const [resendInvite, { isLoading: isResending }] = useResendInviteMutation();
  const [cancelInvite, { isLoading: isCanceling }] = useCancelInviteMutation();

  const handleDelete = async () => {
    if (!deleteModalId) return;
    try {
      await deleteMember(deleteModalId).unwrap();
      toast.success("Member deleted successfully");
      setDeleteModalId(null);
    } catch (error) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message || "Failed to delete member");
    }
  };

  const handleResend = async (id: string) => {
    try {
      await resendInvite(id).unwrap();
      toast.success("Invitation resent successfully");
    } catch (error) {
      const err = error as { data?: { message?: string } };
      // console.log(err);
      toast.error(err?.data?.message || "Failed to resend invitation");
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelInvite(id).unwrap();
      toast.success("Invitation canceled successfully");
    } catch (error) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message || "Failed to cancel invitation");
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
                      {status} ({members?.length})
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
                        onCancel={handleCancel}
                        onEdit={onEdit}
                        isResending={isResending}
                        isCanceling={isCanceling}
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
            </>
          )}
        </div>
      )}
    </div>
  );
});

MembersList.displayName = "MembersList";

export default MembersList;
