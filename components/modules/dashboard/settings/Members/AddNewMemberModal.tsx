"use client";
import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { TiArrowSortedDown } from "react-icons/ti";
import { useForm } from "react-hook-form";

interface AddNewMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MemberFormData {
  email: string;
  role: string;
  team?: string;
}

const roles = ["User", "Admin", "Guest", "Developer"];
const teams = ["Team 1", "Team 2", "Team 3", "Team 4", "Team 5"];

const AddNewMemberModal: React.FC<AddNewMemberModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("User");
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const { register, handleSubmit, setValue, reset } = useForm<MemberFormData>({
    defaultValues: {
      email: "",
      role: "User",
    },
  });
  const onSubmit = async (data: MemberFormData) => { };

  const handleClose = () => {
    reset();
    setSelectedRole("User");
    setSelectedTeam("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative w-[464px] bg-white rounded-2xl border border-gray-200  shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
        <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-3 px-6">
          <h2 className="text-xl font-medium text-gray-950  pt-6">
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

        <div className="space-y-6 px-6 pb-6">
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
                <span className={selectedTeam ? "text-gray-950" : "text-gray-500"}>
                  {selectedTeam || "Select a team"}
                </span>
                <TiArrowSortedDown className="w-4 h-4 text-gray-500" />
              </button>

              {isTeamDropdownOpen && (
                <div className="absolute top-12 left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 h-[200px] overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeam("");
                      setValue("team", "");
                      setIsTeamDropdownOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-sm text-gray-500 hover:bg-gray-50 transition-colors"
                  >
                    None
                  </button>
                  {teams.map((team) => (
                    <button
                      key={team}
                      type="button"
                      onClick={() => {
                        setSelectedTeam(team);
                        setValue("team", team);
                        setIsTeamDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-sm text-gray-950 hover:bg-gray-50 transition-colors"
                    >
                      {team}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit(onSubmit)}
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Send Invite
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNewMemberModal;
