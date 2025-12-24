"use client";
import React, { useState, useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { TiArrowSortedDown } from "react-icons/ti";
import { useForm } from "react-hook-form";
import { IoCheckmark } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "sonner";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useCreateInviteMutation } from "@/lib/api/invitesApi";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

interface AddNewMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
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

const roles = [ "Admin", "Member"];

const AddNewMemberModal: React.FC<AddNewMemberModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Member");
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery({});
  const [createInvite, { isLoading: isCreating }] = useCreateInviteMutation();

  // const selectedTeamName = teamsData?.data?.find((t: any) => t.id === selectedTeam)?.name || "";
  const selectedTeamData = teamsData?.data?.find((t: Team) => t.id === selectedTeam);
  const selectedTeamName = selectedTeamData?.name || "";

  const { register, handleSubmit, setValue, reset } = useForm<MemberFormData>({
    defaultValues: {
      email: "",
      role: "Member",
    },
  });

  useEffect(() => {
    if (isOpen) {
      const timer = requestAnimationFrame(() => setIsAnimating(true));
      return () => cancelAnimationFrame(timer);
    }
  }, [isOpen]);

  const onSubmit = async (data: MemberFormData) => {
    try {
      const payload = {
        email: data.email,
        tenantRole: data.role.toLowerCase() as "admin" | "member",
        teamId: data.team || undefined,
        teamRole: "member"
      };
    
      
     await createInvite(payload).unwrap();
      // console.log(res);
      toast.success("Invitation sent successfully");
      handleClose();
    } catch (err) {
      const error = err as { data?: { message?: string } };
      console.error(error);
      toast.error(error?.data?.message || "Failed to send invitation");
    }
  };

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      reset();
      setSelectedRole("Member");
      setSelectedTeam("");
      onClose();
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Desktop: Centered Modal */}
      {isDesktop && (
        <div className="hidden lg:block relative w-[464px] bg-white rounded-2xl border border-gray-200 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
          <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-3 px-6">
            <h2 className="text-xl font-medium text-gray-950 pt-6">
              Add New Member
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
            >
              <IoClose className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 px-6 pb-6">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="block text-sm font-normal text-gray-950">
                Email<span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                {...register("email", { required: true })}
                className="w-full h-10 px-3.5 text-sm text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            {/* Role Dropdown */}
            <div className="space-y-2">
              <label className="block text-sm font-normal text-gray-950">
                Role<span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                  className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-950 flex items-center justify-between hover:border-gray-300 transition-colors"
                >
                  <span>{selectedRole}</span>
                  <TiArrowSortedDown className="w-4 h-4 text-gray-500" />
                </button>

                {isRoleDropdownOpen && (
                  <div className="absolute top-12 left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden">
                    {roles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSelectedRole(role);
                          setValue("role", role);
                          setIsRoleDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-sm text-gray-950 hover:bg-gray-50 transition-colors"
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
              <label className="block text-sm font-normal text-gray-950">
                Team <span className="text-gray-400">(Optional)</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
                  className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-950 flex items-center justify-between hover:border-gray-300 transition-colors"
                >
                  <span className={selectedTeam ? "text-gray-950 flex items-center gap-2" : "text-gray-500"}>
                    <TeamIcon name={selectedTeamData?.icon} className="w-4 h-4" />
                    {selectedTeamName || "Select a team"}
                  </span>
                  <TiArrowSortedDown className="w-4 h-4 text-gray-500" />
                </button>

                {isTeamDropdownOpen && (
                  <div className="absolute top-12 left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                    <div className="py-2">
                      {isTeamsLoading ? (
                        <div className="flex items-center justify-center py-4 text-gray-500">
                          <ImSpinner2 className="w-5 h-5 animate-spin" />
                        </div>
                      ) : (
                        teamsData?.data?.map((team: Team) => (
                          <button
                            key={team.id}
                            type="button"
                            onClick={() => {
                              const newValue = team.id === selectedTeam ? "" : team.id;
                              setSelectedTeam(newValue);
                              setValue("team", newValue);
                              setIsTeamDropdownOpen(false);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <TeamIcon name={team.icon} className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-900">{team.name}</span>
                            </div>
                            {selectedTeam === team.id && (
                              <IoCheckmark className="w-4 h-4 text-blue-600" />
                            )}
                          </button>
                        ))
                      )}
                      {!isTeamsLoading && (!teamsData?.data || teamsData.data.length === 0) && (
                        <div className="px-3.5 py-2.5 text-sm text-gray-500 text-center">
                          No teams found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isCreating}
              className="w-full h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <ImSpinner2 className="w-4 h-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                "Send Invite"
              )}
            </button>
          </form>
        </div>
      )}

      {/* Mobile: Bottom Sheet */}
      {!isDesktop && (
        <div
          className={`lg:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-gray-200 shadow-[0px_-4px_20px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto transition-transform duration-300 ease-out ${isAnimating ? "translate-y-0" : "translate-y-full"
            }`}
        >
          <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-3xl">
            <h2 className="text-lg font-semibold text-gray-950">
              Add New Member
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <IoClose className="w-6 h-6 text-gray-950" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-6 pb-8">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="block text-base font-medium text-gray-950">
                Email<span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                {...register("email", { required: true })}
                className="w-full h-12 px-4 text-base text-gray-950 placeholder:text-gray-400 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            {/* Role Dropdown */}
            <div className="space-y-2">
              <label className="block text-base font-medium text-gray-950">
                Role<span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-lg text-base text-gray-950 flex items-center justify-between hover:border-gray-300 transition-colors"
                >
                  <span>{selectedRole}</span>
                  <TiArrowSortedDown className="w-5 h-5 text-gray-500" />
                </button>

                {isRoleDropdownOpen && (
                  <div className="absolute top-14 left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden">
                    {roles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSelectedRole(role);
                          setValue("role", role);
                          setIsRoleDropdownOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left text-base text-gray-950 hover:bg-gray-50 transition-colors"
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
              <label className="block text-base font-medium text-gray-950">
                Team <span className="text-gray-400">(Optional)</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-lg text-base text-gray-950 flex items-center justify-between hover:border-gray-300 transition-colors"
                >
                  <span className={selectedTeam ? "text-gray-950 flex items-center gap-2" : "text-gray-400"}>
                    <TeamIcon name={selectedTeamData?.icon} className="w-5 h-5" />
                    {selectedTeamName || "Select a team"}
                  </span>
                  <TiArrowSortedDown className="w-5 h-5 text-gray-500" />
                </button>

                {isTeamDropdownOpen && (
                  <div className="absolute top-14 left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                    <div className="py-2">
                      {isTeamsLoading ? (
                        <div className="flex items-center justify-center py-4 text-gray-500">
                          <ImSpinner2 className="w-5 h-5 animate-spin" />
                        </div>
                      ) : (
                        teamsData?.data?.map((team: Team) => (
                          <button
                            key={team.id}
                            type="button"
                            onClick={() => {
                              const newValue = team.id === selectedTeam ? "" : team.id;
                              setSelectedTeam(newValue);
                              setValue("team", newValue);
                              setIsTeamDropdownOpen(false);
                            }}
                            className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <TeamIcon name={team.icon} className="w-4 h-4 text-gray-500" />
                              <span className="text-base text-gray-900">{team.name}</span>
                            </div>
                            {selectedTeam === team.id && (
                              <IoCheckmark className="w-5 h-5 text-blue-600" />
                            )}
                          </button>
                        ))
                      )}
                      {!isTeamsLoading && (!teamsData?.data || teamsData.data.length === 0) && (
                        <div className="px-4 py-3 text-base text-gray-500 text-center">
                          No teams found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isCreating}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-base font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <ImSpinner2 className="w-5 h-5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                "Send Invite"
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AddNewMemberModal;
