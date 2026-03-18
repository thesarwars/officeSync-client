"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import { useForm, useWatch } from "react-hook-form";
import { IoCheckmark } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "sonner";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useCreateInviteMutation } from "@/lib/api/invitesApi";
import { useUpdateMemberMutation } from "@/lib/api/membersApi";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { UnifiedMember, Member } from "./types";

interface MemberFormProps {
  memberToEdit?: UnifiedMember | null;
  onSuccess: () => void;
  variant: "desktop" | "mobile";
}

interface MemberFormData {
  email: string;
  role: string;
  team?: string;
}

interface Team {
  id: string;
  name: string;
  icon?: string;
}



const TeamIcon = ({ name, className }: { name?: string; className?: string }) => {
  if (!name) return null;
  const Icon = getTeamIcon(name);
  return Icon ? React.createElement(Icon, { className }) : null;
};

const MemberForm = ({ memberToEdit, onSuccess, variant }:MemberFormProps) => {
  const isUpdateMode = !!memberToEdit && memberToEdit.status === "Active";
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);

  const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery(undefined);
  const [createInvite, { isLoading: isCreating }] = useCreateInviteMutation();
  const [updateMember, { isLoading: isUpdating }] = useUpdateMemberMutation();

  const availableRoles = useMemo(() => {
    const baseRoles = ["Admin", "Member"];
    const currentMemberRole = memberToEdit?.role?.toLowerCase();
    
    if (currentMemberRole === "owner") {
      return ["Owner", ...baseRoles];
    }
    
    return baseRoles;
  }, [memberToEdit]);

  const { register, handleSubmit, setValue, reset, control } = useForm<MemberFormData>({
    defaultValues: {
      email: "",
      role: "Member",
      team: "",
    },
  });

  const watchedRole = useWatch({ control, name: "role" });
  const watchedTeamId = useWatch({ control, name: "team" });

  useEffect(() => {
    if (memberToEdit) {
      const roleStr = memberToEdit.role.charAt(0).toUpperCase() + memberToEdit.role.slice(1).toLowerCase();
      const displayRole = availableRoles.includes(roleStr) ? roleStr : "Member";
      
      setValue("email", memberToEdit.email);
      setValue("role", displayRole);
      
      if (memberToEdit.status === "Active") {
        const m = memberToEdit as Member;
        setValue("team", m?.teamId || "");
      }
    } else {
      reset({
        email: "",
        role: "Member",
        team: "",
      });
    }
  }, [memberToEdit, setValue, reset, availableRoles]);

  const selectedTeamData = useMemo(() => teamsData?.data?.find((t: Team) => t.id === watchedTeamId), [teamsData, watchedTeamId]);
  const selectedTeamName = selectedTeamData?.name || "";

  const onSubmit = useCallback(async (data: MemberFormData) => {
    try {
      if (isUpdateMode && memberToEdit) {
        const payload = {
          id: memberToEdit?.id,
          role: data?.role?.toLowerCase(),
          teamId: data?.team || null,
        };
        await updateMember(payload).unwrap();
        toast.success("Member updated successfully");
      } else {
        const payload = {
          email: data.email,
          tenantRole: data.role.toLowerCase() as "admin" | "member",
          teamId: data.team || undefined,
          teamRole: "member"
        };
        await createInvite(payload).unwrap();
        toast.success("Invitation sent successfully");
      }
      onSuccess();
    } catch (err) {
      const error = err as { status?: number; data?: { message?: string } };
      
      if (error?.status === 409) {
        const errorMessage = error?.data?.message || "This user is already a member of your organization or belongs to another organization.";
        toast.error(errorMessage);
      } else {
        toast.error(error?.data?.message || `Failed to ${isUpdateMode ? 'update member' : 'send invitation'}`);
      }
    }
  }, [isUpdateMode, memberToEdit, updateMember, createInvite, onSuccess]);

  const isLoading = isCreating || isUpdating;
  const buttonText = isUpdateMode ? "Update Member" : "Send Invite";
  const loadingText = isUpdateMode ? "Updating..." : "Sending...";

  const { labelClass, inputHeight, dropdownTop, textSize } = useMemo(() => ({
    labelClass: variant === "desktop" ? "block text-sm font-normal text-gray-950" : "block text-base font-medium text-gray-950",
    inputHeight: variant === "desktop" ? "h-10 px-3.5" : "h-12 px-4",
    dropdownTop: variant === "desktop" ? "top-12" : "top-14",
    textSize: variant === "desktop" ? "text-sm" : "text-base",
  }), [variant]);

  const handleToggleRoleDropdown = useCallback(() => setIsRoleDropdownOpen(prev => !prev), []);
  const handleToggleTeamDropdown = useCallback(() => setIsTeamDropdownOpen(prev => !prev), []);

  const handleRoleSelect = useCallback((role: string) => {
    setValue("role", role);
    setIsRoleDropdownOpen(false);
  }, [setValue]);

  const handleTeamSelect = useCallback((teamId: string) => {
    const newValue = teamId === watchedTeamId ? "" : teamId;
    setValue("team", newValue);
    setIsTeamDropdownOpen(false);
  }, [watchedTeamId, setValue]);

  const isRoleDisabled = isUpdateMode && memberToEdit?.role?.toLowerCase() === "owner";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`space-y-6 ${variant === "desktop" ? "px-6 pb-6" : "p-4 pb-8"}`}>
      {/* Email Input */}
      <div className="space-y-2">
        <label className={labelClass}>
          Email{!isUpdateMode && <span className="text-red-500">*</span>}
        </label>
        <input
          type="email"
          placeholder="Enter your email"
          {...register("email", { required: !isUpdateMode })}
          disabled={isUpdateMode}
          className={`w-full ${inputHeight} ${textSize} text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors disabled:bg-gray-50 disabled:text-gray-500`}
        />
      </div>

      {/* Role Dropdown */}
      <div className="space-y-2">
        <label className={labelClass}>
          Role<span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => !isRoleDisabled && handleToggleRoleDropdown()}
            disabled={isRoleDisabled}
            className={`w-full ${inputHeight} ${isRoleDisabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white hover:border-gray-300'} border border-gray-200 rounded-lg ${textSize} text-gray-950 flex items-center justify-between transition-colors`}
          >
            <span>{watchedRole}</span>
            {!isRoleDisabled && <TiArrowSortedDown className={`${variant === "desktop" ? "w-4 h-4" : "w-5 h-5"} text-gray-500`} />}
          </button>

          {isRoleDropdownOpen && (
            <div className={`absolute ${dropdownTop} left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden`}>
              {availableRoles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={`w-full px-3.5 py-2.5 text-left ${textSize} text-gray-950 hover:bg-gray-50 transition-colors`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Team Dropdown (Optional) */}
      <div className="space-y-2">
        <label className={labelClass}>
          Team <span className="text-gray-400">(Optional)</span>
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={handleToggleTeamDropdown}
            className={`w-full ${inputHeight} bg-white border border-gray-200 rounded-lg ${textSize} text-gray-950 flex items-center justify-between hover:border-gray-300 transition-colors`}
          >
            <span className={watchedTeamId ? "text-gray-950 flex items-center gap-2" : "text-gray-500"}>
              <TeamIcon name={selectedTeamData?.icon} className={`${variant === "desktop" ? "w-4 h-4" : "w-5 h-5"}`} />
              {selectedTeamName || "Select a team"}
            </span>
            <TiArrowSortedDown className={`${variant === "desktop" ? "w-4 h-4" : "w-5 h-5"} text-gray-500`} />
          </button>

          {isTeamDropdownOpen && (
            <div className={`absolute ${dropdownTop} left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto`}>
              <div className="py-2">
                {isTeamsLoading ? (
                  <div className="flex items-center justify-center py-4 text-gray-500">
                    <ImSpinner2 className="w-5 h-5 animate-spin" />
                  </div>
                ) : (
                  teamsData?.data?.map((team: Team) => (
                    <button
                      key={team?.id}
                      type="button"
                      onClick={() => handleTeamSelect(team?.id)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors`}
                    >
                      <div className="flex items-center gap-3">
                        <TeamIcon name={team?.icon} className="w-4 h-4 text-gray-500" />
                        <span className={`${textSize} text-gray-900`}>{team?.name}</span>
                      </div>
                      {watchedTeamId === team?.id && (
                        <IoCheckmark className="w-4 h-4 text-blue-600" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className={`w-full ${inputHeight} bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white ${textSize} font-medium rounded-lg transition-colors flex items-center justify-center gap-2`}
      >
        {isLoading ? (
          <>
            <ImSpinner2 className={`${variant === "desktop" ? "w-4 h-4" : "w-5 h-5"} animate-spin`} />
            <span>{loadingText}</span>
          </>
        ) : (
          buttonText
        )}
      </button>
    </form>
  );
};

export default MemberForm;
