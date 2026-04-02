import React, { useState, useEffect, useRef, useLayoutEffect, memo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { HiDotsVertical } from "react-icons/hi";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { LuUser, LuArchiveRestore } from "react-icons/lu";
import { UnifiedMember } from "./types";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface MemberRowProps {
  member: UnifiedMember;
  index: number;
  onDelete: (id: string) => void;
  onResend: (id: string) => void;
  onCancel: (id: string) => void;
  onDeleteInvite: (id: string) => void;
  onEdit: (member: UnifiedMember) => void;
  isResending: boolean;
  isCanceling: boolean;
  isDeletingInvite: boolean;
  isOnline: boolean;
  isArchiveView?: boolean;
  onRestore?: (member: UnifiedMember) => void;
  isRestoring?: boolean;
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

  isOnline,
  isArchiveView,
  onRestore,
  isRestoring
}:MemberRowProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, isOwner, isAdmin, isMember } = useRole();
  const isSelf = user?.id === member?.id;
  const capitalizedRole = member.role.charAt(0).toUpperCase() + member.role.slice(1).toLowerCase();

  // Role-based management logic:
  // 1. Members cannot perform any management actions (disabled icon).
  // 2. Admins cannot edit or delete Owners (disabled icon).
  // 3. Owners can edit everyone, and delete anyone except themselves.
  // 4. Admins can edit themselves, other Admins, and Members, but can only delete Members.
  const targetRole = member.role.toLowerCase();
  const isTargetOwner = targetRole.includes("owner");
  const isTargetMember = targetRole.includes("member");
  
  // High-level permission flags
  const isActionDisabled = isMember || (isAdmin && isTargetOwner);
  
  // Specific action permissions (only relevant if not disabled)
  const canEdit = isOwner || (isAdmin && !isTargetOwner);
  
  const canDeleteOrCancel = 
    (isOwner && !isSelf) || // Owner can delete anyone except self
    (isAdmin && isTargetMember); // Admin can ONLY delete members

  useLayoutEffect(() => {
    if (isMenuOpen && buttonRef.current && dropdownRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      
      // Calculate height based on visible items
      let itemCount = 0;
      if (member.status === "Active") {
        if (canEdit) itemCount++;
        if (canDeleteOrCancel) itemCount++;
      } else if (member.status === "Invited") {
        // Invited status: Resend, Cancel, and Delete
        itemCount++; // Resend
        if (canDeleteOrCancel) {
          itemCount++; // Cancel
          itemCount++; // Delete
        }
      }
      
      const dropdownHeight = itemCount * 40;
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
  }, [isMenuOpen, member.status, isSelf, canEdit, canDeleteOrCancel]);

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
        {member.status === "Archive" ? (
          <span className="text-sm text-gray-500 italic">Archived</span>
        ) : isOnline ? (
          <>
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-green-600 font-medium">Online</span>
          </>
        ) : (
          <span className="text-sm text-gray-500">Offline</span>
        )}
      </div>

      <div className="relative flex justify-end">
        {isArchiveView ? (
          <button
            onClick={() => onRestore?.(member)}
            disabled={isRestoring}
            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-2"
            title="Restore Member"
          >
            {isRestoring ? (
              <LoadingSpinner className="w-4 h-4" />
            ) : (
              <>
                <LuArchiveRestore className="w-5 h-5 text-blue-600" />
                <span className="text-xs font-medium hidden sm:inline">Restore</span>
              </>
            )}
          </button>
        ) : (
          <>
            <button
              ref={buttonRef}
              onClick={() => !isActionDisabled && setIsMenuOpen(!isMenuOpen)}
              disabled={isActionDisabled}
              className={`p-1 rounded-full transition-colors ${
                isActionDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "hover:bg-gray-200"
              }`}
              aria-label="Actions"
            >
              <HiDotsVertical className="w-5 h-5 text-gray-500" />
            </button>

            {isMenuOpen &&
              createPortal(
                <div
                  ref={dropdownRef}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-in fade-in zoom-in duration-200 shadow-xl"
                >
                  {member?.status === "Active" ? (
                    <>
                      {canEdit && (
                        <button
                          onClick={() => {
                            onEdit(member);
                            setIsMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors font-medium flex items-center gap-2 whitespace-nowrap"
                        >
                          <FiEdit className="w-4 h-4 text-gray-500" /> Edit
                        </button>
                      )}
                      {canDeleteOrCancel && (
                        <button
                          onClick={() => {
                            onDelete(member?.id);
                            setIsMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors font-medium flex items-center gap-2 border-t border-gray-100 whitespace-nowrap"
                        >
                          <AiOutlineDelete className="w-4 h-4" /> Archive {capitalizedRole}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {canEdit && (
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
                      )}
                      {canDeleteOrCancel && (
                        <>
                          <button
                            onClick={() => {
                              onCancel(member?.id);
                              setIsMenuOpen(false);
                            }}
                            disabled={isCanceling}
                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 border-t border-gray-100"
                          >
                            {isCanceling ? "Canceling..." : "Cancel Invitation"}
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>,
                document.body
              )}
          </>
        )}
      </div>
    </div>
  );
});

MemberRow.displayName = "MemberRow";

export default MemberRow;
