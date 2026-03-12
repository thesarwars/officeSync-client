/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import { useGetProjectStatusesQuery, useGetProjectLabelsQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

export const useProjectFormOptions = (options?: { skip?: boolean }) => {
  const skip = options?.skip || false;
  const { data: statusesData, isLoading: isStatusesLoading } = useGetProjectStatusesQuery(undefined, { skip });
  const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery(undefined, { skip });
  const { data: membersData, isLoading: isMembersLoading } = useGetMembersQuery(undefined, { skip });
  const { data: labelsData, isLoading: isLabelsLoading } = useGetProjectLabelsQuery(undefined, { skip });

  const statusOptions = (statusesData?.data || []).map((status: any) => ({
    value: status.id,
    label: status.name,
    color: status.color,
  }));

  // console.log("statusOptions from useProjectFormOptions", statusOptions);

  const teamOptions = (teamsData?.data || []).map((team: any) => ({
    value: team.id,
    label: team.name,
    icon: getTeamIcon(team.icon || ""),
  }));

  const leadOptions = (membersData?.data || []).map((member: any) => ({
    value: member.id,
    label: member.displayName || "Unknown",
    avatar: member.avatarUrl,
  }));

  const memberOptions = (membersData?.data || []).map((member: any) => ({
    value: member.id,
    label: member.displayName || "Unknown",
    avatar: member.avatarUrl,
  }));

  const labelOptions = (labelsData?.data || []).map((label: any) => ({
    value: label.id,
    label: label.name,
    color: label.color,
    icon: getLibraryIcon(label.icon || ""),
  }));

  const isLoadingData = isStatusesLoading || isTeamsLoading || isMembersLoading || isLabelsLoading;

  return {
    options: {
      statusOptions,
      teamOptions,
      leadOptions,
      memberOptions,
      labelOptions,
    },
    isLoadingData,
  };
};
