"use client";
import { useMemo } from "react";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

export const useGetLibraryIcon = (iconName?: string | null) => {
  return useMemo(() => {
    if (!iconName) return null;
    return getLibraryIcon(iconName);
  }, [iconName]);
};

export const useGetTeamIcon = (iconName?: string | null) => {
  return useMemo(() => {
    if (!iconName) return null;
    return getTeamIcon(iconName);
  }, [iconName]);
};
