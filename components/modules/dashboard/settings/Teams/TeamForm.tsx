/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useCallback } from "react";

import { useForm } from "react-hook-form";
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import TeamIconsModal from "../../../../shared/Teams/TeamIconsModal";
import { getTeamIcon } from "../../../../shared/Teams/teamIcons";
import teamIconDefault from "@/public/assets/onboarding/team.png";
import { useCreateTeamMutation, useUpdateTeamMutation } from "@/lib/api/teamsApi";


interface TeamFormProps {
  team?: any;
  onSuccess: () => void;
  isMobile?: boolean;
}

interface TeamFormData {
  teamName: string;
  teamIdentifier: string;
}

const TeamForm: React.FC<TeamFormProps> = ({ team, onSuccess, isMobile = false }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<TeamFormData>({
    defaultValues: {
      teamName: team?.name || "",
      teamIdentifier: team?.identifier || "",
    }
  });
  const [selectedIcon, setSelectedIcon] = useState<string>(team?.icon || "");
  const [showIconModal, setShowIconModal] = useState<boolean>(false);

  const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();
  const isLoading = isCreating || isUpdating;

  const handleIconSelect = useCallback((iconName: string) => {
    setSelectedIcon(iconName);
    setShowIconModal(false);
  }, []);

  const handleFormSubmit = useCallback(async (data: TeamFormData) => {
    if (!selectedIcon) {
      toast.error("Please select a team icon");
      return;
    }

    try {
      if (team) {
        await updateTeam({
          id: team.id,
          data: {
            name: data.teamName,
            identifier: data.teamIdentifier,
            icon: selectedIcon,
          }
        }).unwrap();
        toast.success("Team updated successfully!");
      } else {
        await createTeam({
          name: data.teamName,
          identifier: data.teamIdentifier,
          icon: selectedIcon,
        }).unwrap();
        toast.success("Team created successfully!");
      }
      onSuccess();
    } catch (error: any) {
      console.error("Failed to save team:", error);
      toast.error(error?.data?.message || `Failed to ${team ? "update" : "create"} team`);
    }
  }, [selectedIcon, team, updateTeam, createTeam, onSuccess]);

  const handleRemoveIcon = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIcon("");
  }, []);

  const handleOpenIconModal = useCallback(() => {
    setShowIconModal(true);
  }, []);

  const handleCloseIconModal = useCallback(() => {
    setShowIconModal(false);
  }, []);

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className={isMobile ? "space-y-6" : "space-y-10"}>
      {!isMobile && (
        <div className="space-y-2 text-center">
          <h1 className="text-[32px] font-medium text-gray-950">
            {team ? "Edit team" : "Create a new team"}
          </h1>
          <p className="text-[16px] text-gray-950">
            {team 
              ? "Update your team settings and identifier"
              : "Create a new team to manage separate cycles, workflows and notifications"}
          </p>
        </div>
      )}

      <div className={isMobile ? "space-y-4" : "space-y-6"}>
        {/* Team Icon Upload */}
        <div className={isMobile ? "flex flex-col gap-2" : "flex items-center justify-between"}>
          <label className={`block text-base text-gray-950 ${isMobile ? "font-medium" : "font-normal"}`}>
            Team Icon
          </label>
          <div className="relative pr-1">
            <button
              type="button"
              onClick={handleOpenIconModal}
              className="w-[46px] h-[46px] flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            >
              {selectedIcon ? (
                <span className="text-xl text-gray-900">
                  {React.createElement(getTeamIcon(selectedIcon) || "span")}
                </span>
              ) : (
                <Image src={teamIconDefault} alt="Team" width={46} height={46} />
              )}
            </button>
            {selectedIcon && (
              <button
                type="button"
                onClick={handleRemoveIcon}
                className="absolute -top-2 -right-2 bg-white rounded-full border border-gray-200 p-1 hover:bg-gray-50 transition-colors shadow-sm"
              >
                <IoClose className="w-3 h-3 text-gray-500" />
              </button>
            )}
            <TeamIconsModal
              isOpen={showIconModal}
              onClose={handleCloseIconModal}
              onSelect={handleIconSelect}
              selectedIcon={selectedIcon}
            />
          </div>
        </div>


        {/* Team Name */}
        <div className="flex flex-col gap-2">
          <div className={isMobile ? "form-group" : "flex items-center justify-between"}>
            {!isMobile && (
              <label className="block text-base font-normal text-gray-950">
                Team Name
              </label>
            )}
            {isMobile && (
               <label className="block text-base font-medium text-gray-950 mb-1">
               Team Name
             </label>
            )}
            <div className={isMobile ? "w-full" : "w-[252px]"}>
              <input
                type="text"
                placeholder="e.g. Engineering"
                {...register("teamName", { required: "Team name is required" })}
                className={`w-full text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors ${
                  isMobile ? "h-12 px-4 text-base" : "h-10 px-3.5 text-sm"
                }`}
              />
            </div>
          </div>
          {errors.teamName && (
            <p className={`text-sm text-red-600 ${isMobile ? "" : "text-right"}`}>{errors.teamName.message}</p>
          )}
        </div>

        {/* Identifier */}
        <div className="flex flex-col gap-2">
          <div className={isMobile ? "form-group" : "flex items-center justify-between"}>
            <div className={isMobile ? "" : "w-[252px]"}>
              <label className={`block text-base text-gray-950 ${isMobile ? "font-medium" : "font-normal"}`}>
                Identifier
              </label>
              <p className="text-sm text-gray-500">
                Used to identify issues from this team (ENG-123)
              </p>
            </div>
            <div className={isMobile ? "w-full mt-1" : "w-[252px]"}>
              <input
                type="text"
                placeholder="e.g. ENG"
                {...register("teamIdentifier", { required: "Identifier is required" })}
                className={`w-full text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors ${
                  isMobile ? "h-12 px-4 text-base" : "h-10 px-3.5 text-sm"
                }`}
              />
            </div>
          </div>
          {errors.teamIdentifier && (
            <p className={`text-sm text-red-600 ${isMobile ? "" : "text-right"}`}>{errors.teamIdentifier.message}</p>
          )}
        </div>
      </div>

      <div className={isMobile ? "pt-2" : "flex flex-col items-end pt-4"}>
        <button
          type="submit"
          disabled={isLoading}
          className={`bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
            isMobile ? "w-full h-12 text-base" : "w-[173px] h-10 px-4 py-2.5 text-sm"
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {team ? "Updating..." : "Creating..."}
            </>
          ) : (
            team ? "Update Team" : "Create Team"
          )}
        </button>
      </div>
    </form>
  );
};

export default TeamForm;
