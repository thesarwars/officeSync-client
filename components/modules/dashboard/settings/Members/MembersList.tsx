"use client";
import React from "react";
import Image from "next/image";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { LuUser } from "react-icons/lu";
import { UnifiedMember } from "./types";

interface MembersListProps {
  isLoading: boolean;
  isError: boolean;
  groupedMembers: Record<string, UnifiedMember[]>;
  expandedGroups: string[];
  toggleGroup: (status: string) => void;
  searchQuery: string;
}

const MembersList: React.FC<MembersListProps> = ({
  isLoading,
  isError,
  groupedMembers,
  expandedGroups,
  toggleGroup,
  searchQuery,
}) => {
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
          <div className="grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
              Name <GoArrowDown className="w-4 h-4" />
            </div>
            <div className="text-sm font-medium text-gray-950">Email</div>
            <div className="text-sm font-medium text-gray-950">Role</div>
            <div className="text-sm font-medium text-gray-950">Joined</div>
            <div className="text-sm font-medium text-gray-950">Last seen</div>
          </div>

          {/* Table Body */}
          {Object.keys(groupedMembers).length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500 border-b border-gray-200">
              <p className="text-sm">No members found</p>
              {searchQuery && (
                <p className="text-sm mt-2">Try adjusting your search or filter</p>
              )}
            </div>
          ) : (
            <>
              {Object.entries(groupedMembers).map(([status, members]) => (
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
                      {status} ({members.length})
                    </span>
                  </button>

                  {expandedGroups.includes(status) &&
                    members.map((member, index) => (
                      <div
                        key={member.id}
                        className={`grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
                          index % 2 === 1 ? "bg-black/5" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2 pl-6">
                          {member.avatarUrl ? (
                            <Image
                              src={member.avatarUrl}
                              alt={member.name}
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
                            title={member.name}
                          >
                            {member.name}
                          </span>
                        </div>

                        <div
                          className="text-sm text-gray-950 truncate"
                          title={member.email}
                        >
                          {member.email}
                        </div>
                        <div className="text-sm text-gray-950">{member.role}</div>
                        <div className="text-sm text-gray-950">{member.joined}</div>

                        <div className="flex items-center gap-2">
                          {member.lastSeen === "Online" ? (
                            <>
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm text-green-600 font-medium">
                                Online
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-gray-500">Offline</span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MembersList;
