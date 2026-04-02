/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";
import TeamRow from "./TeamRow";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface TeamTableProps {
  teams: any[];
  onEdit: (team: any) => void;
  onDelete: (team: any) => void;
  isArchiveView?: boolean;
  onRestore?: (team: any) => void;
  restoringTeamId?: string | number | null;
  isLoadingData?: boolean;
}

const TeamTable = ({ teams, onEdit, onDelete, isArchiveView, onRestore, restoringTeamId, isLoadingData }: TeamTableProps) => {

  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Active", "Inactive", "Archive"]);

  const toggleGroup = (status: string) => {
    setExpandedGroups((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  // Grouping logic (dynamic based on team status if it exists, otherwise mapping all to Active for now as per demo, but let's assume teams have status)
  // Based on requirement, we should show Active and Inactive groups if applicable.
  // The API response doesn't show a 'status' field, so I'll default them to 'Active'.
  
  const groupedTeams = teams.reduce((acc, team) => {
    const status = isArchiveView ? "Archive" : (team?.status || "Active");
    if (!acc[status]) acc[status] = [];
    acc[status].push(team);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="w-full bg-white overflow-x-auto">
      <div className="min-w-[600px]">
        {/* Table Header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_0.5fr] gap-4 px-6 py-4 border-b border-gray-200 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6 cursor-pointer hover:text-blue-600 transition-colors">
            Name
            <GoArrowDown className="w-4 h-4" />
          </div>
          <div className="text-sm font-medium text-gray-950">Projects</div>
          <div className="text-sm font-medium text-gray-950">Members</div>
          <div className="text-sm font-medium text-gray-950">Tasks</div>
          <div className="text-sm font-medium text-gray-950">Created</div>
          <div className="text-sm font-medium text-gray-950 text-right">Action</div>
        </div>

        {/* Table Body */}
        {isLoadingData ? (
          <div className="flex items-center justify-center py-20 bg-white">
            <LoadingSpinner className="w-8 h-8" />
          </div>
        ) : (
          (Object.entries(groupedTeams) as [string, any[]][]).map(([status, groupTeams]) => (
            <div key={status}>
              {/* Group Header */}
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
                  {status} {groupTeams?.length}
                </span>
              </button>

              {/* Team Rows */}
              {expandedGroups.includes(status) &&
                groupTeams?.map((team: any, index: number) => (
                  <TeamRow
                    key={team?.id}
                    team={team}
                    index={index}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isArchiveView={isArchiveView}
                    onRestore={onRestore}
                    isRestoring={restoringTeamId === team?.id}
                  />
                ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TeamTable;
