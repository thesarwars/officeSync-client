"use client";
import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { useForm } from "react-hook-form";
import Image from "next/image";

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TeamFormData {
  teamIcon?: File;
  teamName: string;
  teamIdentifier: string;
}

const CreateTeamModal: React.FC<CreateTeamModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [teamIcon, setTeamIcon] = useState<string | null>(null);
  const { register, handleSubmit, setValue, reset } = useForm<TeamFormData>();

  const handleIconSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTeamIcon(reader.result as string);
      };
      reader.readAsDataURL(file);
      setValue("teamIcon", file);
    }
  };

  const onSubmit = async (data: TeamFormData) => {
    console.log("Creating team with data:", data);

    const formData = new FormData();
    if (data.teamIcon instanceof File) {
      formData.append("teamIcon", data.teamIcon);
    }
    formData.append("teamName", data.teamName);
    formData.append("teamIdentifier", data.teamIdentifier);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    alert(`Team "${data.teamName}" created successfully!`);

    // Reset form and close modal
    setTeamIcon(null);
    reset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <IoClose className="w-6 h-6 text-gray-950" />
        </button>

        <div className="space-y-10">
          <div className="space-y-2 text-center">
            <h1 className="text-[32px] font-medium text-gray-950">
              Create a new team
            </h1>
            <p className="text-[16px] text-gray-950">
              Create a new team to manage separate cycles, workflows and
              notifications
            </p>
          </div>

          <div className="space-y-6">
            {/* Team Icon Upload */}
            <div className="flex items-center justify-between">
              <label className="block text-base font-normal text-gray-950">
                Team Icon
              </label>
              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIconSelect}
                  className="hidden"
                  id="team-icon-upload"
                />
                <label
                  htmlFor="team-icon-upload"
                  className="w-[52px] h-[52px] p-2 rounded-lg border border-gray-200 bg-white flex items-center justify-center cursor-pointer hover:border-blue-600 transition-colors overflow-hidden"
                >
                  {teamIcon ? (
                    <Image
                      src={teamIcon}
                      width={52}
                      height={52}
                      alt="Team Icon"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  )}
                </label>
                <div className="absolute inset-0 bg-black/40 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Team Name */}
            <div className="flex items-center justify-between">
              <label className="block text-base font-normal text-gray-950">
                Team Name
              </label>
              <div className="w-[252px]">
                <input
                  type="text"
                  placeholder="e.g. Engineering"
                  {...register("teamName", { required: true })}
                  className="w-full h-10 px-3.5 text-sm text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            {/* Identifier */}
            <div className="flex items-center justify-between">
              <div className="w-[252px]">
                <label className="block text-base font-normal text-gray-950">
                  Identifier
                </label>
                <p className="text-sm text-gray-500">
                  Used to identify issues from this team (ENG-123)
                </p>
              </div>
              <div className="w-[252px]">
                <input
                  type="text"
                  placeholder="e.g. ENG"
                  {...register("teamIdentifier", { required: true })}
                  className="w-full h-10 px-3.5 text-sm text-gray-950 placeholder:text-gray-500 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors uppercase"
                  maxLength={5}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-4">
            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              className="w-[173px] h-10 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Create Team
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTeamModal;
