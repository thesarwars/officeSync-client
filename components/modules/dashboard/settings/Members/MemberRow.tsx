import React, { useState, useEffect, useRef, useLayoutEffect, memo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { HiDotsVertical } from "react-icons/hi";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { LuUser } from "react-icons/lu";
import { UnifiedMember } from "./types";
import { useRole } from "@/hooks/useRole";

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

export default MemberRow;
