/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { LuArchiveRestore } from "react-icons/lu";
import { getTeamIcon } from "../../../../shared/Teams/teamIcons";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface TeamRowProps {
  team: any;
  index: number;
  onEdit: (team: any) => void;
  onDelete: (team: any) => void;
  isArchiveView?: boolean;
  onRestore?: (team: any) => void;
  isRestoring?: boolean;
}

const TeamRow = React.memo(({ team, index, onEdit, onDelete, isArchiveView, onRestore, isRestoring }: TeamRowProps) => {
 
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { isAdminOrOwner } = useRole();

  useLayoutEffect(() => {
    if (isMenuOpen && buttonRef.current && dropdownRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const dropdownHeight = 88; // Height of the 2 items approximately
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
      className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr_0.5fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
        index % 2 === 1 ? "bg-black/5" : ""
      }`}
    >
      <div className="flex items-center gap-2 pl-6">
        <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600">
          {React.createElement(getTeamIcon(team?.icon || "") || "span", {
            size: 16,
          })}
        </div>
        <span className="text-sm text-gray-950">{team?.name}</span>
      </div>

      <div className="text-sm text-gray-950">{team?.projectCount}</div>
      <div className="text-sm text-gray-950">{team?.memberCount}</div>
      <div className="text-sm text-gray-950">{team?.taskCount}</div>

      <div className="text-sm text-gray-950">
        {new Date(team?.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}
      </div>

      <div className="flex items-center justify-end">
        {isArchiveView ? (
          <button
            onClick={() => onRestore?.(team)}
            disabled={isRestoring}
            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-2"
            title="Restore Team"
          >
            {isRestoring ? (
              <LoadingSpinner className="w-4 h-4" />
            ) : (
              <>
                <LuArchiveRestore className="w-5 h-5" />
                <span className="text-xs font-medium hidden sm:inline">Restore</span>
              </>
            )}
          </button>
        ) : (
          <div className="actions-menu relative">
            <button
              ref={buttonRef}
              onClick={() => isAdminOrOwner && setIsMenuOpen(!isMenuOpen)}
              disabled={!isAdminOrOwner}
              className={`p-1 rounded transition-colors ${
                isAdminOrOwner 
                  ? "hover:bg-gray-200" 
                  : "cursor-not-allowed opacity-50"
              }`}
            >
              <BsThreeDotsVertical className="w-4 h-4 text-gray-500" />
            </button>
            {isAdminOrOwner && isMenuOpen &&
              createPortal(
                <div
                  ref={dropdownRef}
                  className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in duration-200"
                >
                  <button
                    onClick={() => {
                      onEdit(team);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <FiEdit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete(team);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <AiOutlineDelete className="w-4 h-4" />
                    Archive Team
                  </button>
                </div>,
                document.body
              )}
          </div>
        )}
      </div>
    </div>
  );
});

TeamRow.displayName = "TeamRow";

export default TeamRow;
