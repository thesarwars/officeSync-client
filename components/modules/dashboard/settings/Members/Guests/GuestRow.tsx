"use client";

import React, { useEffect, useLayoutEffect, useRef, useState, memo } from "react";
import { createPortal } from "react-dom";
import { HiDotsVertical } from "react-icons/hi";
import { LuUser } from "react-icons/lu";
import { useRole } from "@/hooks/useRole";
import { Guest } from "./types";

interface GuestRowProps {
  guest: Guest;
  index: number;
  onResend: (guest: Guest) => void;
  onCancel: (guest: Guest) => void;
  isResending: boolean;
}

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const GuestRow = memo(
  ({ guest, index, onResend, onCancel, isResending }: GuestRowProps) => {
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
      <div
        className={`grid grid-cols-[1.6fr_2fr_0.8fr_1.4fr_0.9fr_1fr_0.5fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
          index % 2 === 1 ? "bg-black/5" : ""
        }`}
      >
        {/* Name */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
            <LuUser className="w-4 h-4 text-gray-500" />
          </div>
          <span className="text-sm text-gray-950 truncate" title={guest.name}>
            {guest.name}
          </span>
        </div>

        {/* Email */}
        <div className="text-sm text-gray-950 truncate" title={guest.email}>
          {guest.email}
        </div>

        {/* Role */}
        <div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-600 capitalize">
            {guest.role}
          </span>
        </div>

        {/* Projects */}
        <div className="min-w-0">
          {guest.projects.length === 0 ? (
            <span className="text-sm text-gray-400">—</span>
          ) : (
            <div className="flex flex-wrap items-center gap-1">
              {guest.projects.slice(0, 2).map((project) => (
                <span
                  key={project.id}
                  title={project.name}
                  className="inline-flex max-w-[120px] items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium"
                >
                  <span className="truncate">{project.name}</span>
                </span>
              ))}
              {guest.projects.length > 2 && (
                <span
                  title={guest.projects
                    .slice(2)
                    .map((p) => p.name)
                    .join(", ")}
                  className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-xs font-medium"
                >
                  +{guest.projects.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Status */}
        <div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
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
        </div>

        {/* Invited at */}
        <div className="text-sm text-gray-600">{formatDate(guest.invitedAt)}</div>

        {/* Actions */}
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
    );
  },
);

GuestRow.displayName = "GuestRow";

export default GuestRow;
