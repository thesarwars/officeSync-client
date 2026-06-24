"use client";

import React, { useEffect, useLayoutEffect, useRef, useState, memo } from "react";
import { createPortal } from "react-dom";
import { HiDotsVertical } from "react-icons/hi";
import { LuUser } from "react-icons/lu";
import { useRole } from "@/hooks/useRole";
import { ProjectGuest } from "./types";

interface ProjectGuestRowProps {
  guest: ProjectGuest;
  onResend: (guest: ProjectGuest) => void;
  onCancel: (guest: ProjectGuest) => void;
  isResending: boolean;
}

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ProjectGuestRow = memo(
  ({ guest, onResend, onCancel, isResending }: ProjectGuestRowProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Only owners and admins can resend or cancel invitations.
    const { isAdminOrOwner } = useRole();

    useLayoutEffect(() => {
      if (isMenuOpen && buttonRef.current && dropdownRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const dropdownHeight = 88; // two items
        const spaceBelow = window.innerHeight - rect.bottom;
        const openAbove = spaceBelow < dropdownHeight && rect.top > spaceBelow;

        Object.assign(dropdownRef.current.style, {
          position: "fixed",
          top: openAbove
            ? `${rect.top - dropdownHeight - 4}px`
            : `${rect.bottom + 4}px`,
          left: `${rect.right - 192}px`,
          width: "192px",
          zIndex: "9999",
        });
      }
    }, [isMenuOpen]);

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
      <div className="flex items-center justify-between gap-2 py-2 px-2 hover:bg-gray-50 rounded-lg">
        {/* Guest identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
            <LuUser className="w-4 h-4 text-gray-500" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-gray-900 truncate" title={guest.name}>
              {guest.name}
            </p>
            <p className="text-xs text-gray-500">
              Invited {formatDate(guest.invitedAt)}
            </p>
          </div>
        </div>

        {/* Status + actions */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
              guest.status === "Accepted"
                ? "bg-green-50 text-green-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                guest.status === "Accepted" ? "bg-green-500" : "bg-amber-500"
              }`}
            />
            {guest.status}
          </span>

          <div className="relative flex justify-end">
            <button
              ref={buttonRef}
              onClick={() => isAdminOrOwner && setIsMenuOpen((prev) => !prev)}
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

            {isMenuOpen &&
              isAdminOrOwner &&
              createPortal(
                <div
                  ref={dropdownRef}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-in fade-in zoom-in duration-200 shadow-xl"
                >
                  <button
                    onClick={() => {
                      onResend(guest);
                      setIsMenuOpen(false);
                    }}
                    disabled={isResending}
                    className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {isResending ? "Resending..." : "Resend Invitation"}
                  </button>
                  <button
                    onClick={() => {
                      onCancel(guest);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100 whitespace-nowrap"
                  >
                    Cancel Invitation
                  </button>
                </div>,
                document.body,
              )}
          </div>
        </div>
      </div>
    );
  },
);

ProjectGuestRow.displayName = "ProjectGuestRow";

export default ProjectGuestRow;
