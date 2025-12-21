/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { useForm } from "react-hook-form";
import Image from "next/image";
import { toast } from "sonner";
import TeamIconsModal from "../../../../shared/Teams/TeamIconsModal";
import { getTeamIcon } from "../../../../shared/Teams/teamIcons";
import teamIcon from "@/public/assets/onboarding/team.png";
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
  const { register, handleSubmit } = useForm<TeamFormData>();

  const [selectedIcon, setSelectedIcon] = useState<string>("");
  const [showIconModal, setShowIconModal] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    }
  }, [isOpen]);

  const handleIconSelect = (iconName: string) => {
    setSelectedIcon(iconName);
    setShowIconModal(false);
  };

  const handleFormSubmit = (data: any) => {
    const formData = { ...data, teamIcon: selectedIcon };
    console.log(formData);
    toast.success("Team created successfully!");
    onClose();
  };

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center lg:p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Desktop: Centered Modal */}
      <div className="hidden lg:block relative w-full max-w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <IoClose className="w-6 h-6 text-gray-950" />
        </button>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-10">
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
              <div className="relative pr-1">
                <button
                  type="button"
                  onClick={() => setShowIconModal(true)}
                  className="w-[46px] h-[46px] flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                >
                  {selectedIcon ? (
                    <span className="text-xl text-gray-900">
                      {React.createElement(getTeamIcon(selectedIcon) || "span")}
                    </span>
                  ) : (
                    <Image src={teamIcon} alt="Team" width={46} height={46} />
                  )}
                </button>
                {selectedIcon && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIcon("");
                    }}
                    className="absolute -top-2 -right-2 bg-white rounded-full border border-gray-200 p-1 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    <IoClose className="w-3 h-3 text-gray-500" />
                  </button>
                )}
                <TeamIconsModal
                  isOpen={showIconModal}
                  onClose={() => setShowIconModal(false)}
                  onSelect={handleIconSelect}
                  selectedIcon={selectedIcon}
                />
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
              type="submit"
              className="w-[173px] h-10 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Create Team
            </button>
          </div>
        </form>
      </div>

      {/* Mobile: Bottom Sheet */}
      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-gray-200 shadow-[0px_-4px_20px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto transition-transform duration-300 ease-out ${isAnimating ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-3xl">
          <h1 className="text-lg font-semibold text-gray-950">
            Create a new team
          </h1>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <IoClose className="w-6 h-6 text-gray-950" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-4 space-y-6 pb-8">
          <p className="text-sm text-gray-600">
            Create a new team to manage separate cycles, workflows and
            notifications
          </p>

          <div className="space-y-4">
            {/* Team Icon Upload */}
            <div className="flex flex-col gap-2">
              <label className="block text-base font-medium text-gray-950">
                Team Icon
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowIconModal(true)}
                  className="w-[46px] h-[46px] flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                >
                  {selectedIcon ? (
                    <span className="text-xl text-gray-900">
                      {React.createElement(getTeamIcon(selectedIcon) || "span")}
                    </span>
                  ) : (
                    <Image src={teamIcon} alt="Team" width={46} height={46} />
                  )}
                </button>
                {selectedIcon && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIcon("");
                    }}
                    className="absolute -top-2 -right-2 bg-white rounded-full border border-gray-200 p-1 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    <IoClose className="w-3 h-3 text-gray-500" />
                  </button>
                )}
                <TeamIconsModal
                  isOpen={showIconModal}
                  onClose={() => setShowIconModal(false)}
                  onSelect={handleIconSelect}
                  selectedIcon={selectedIcon}
                />
              </div>
            </div>

            {/* Team Name */}
            <div className="flex flex-col gap-2">
              <label className="block text-base font-medium text-gray-950">
                Team Name
              </label>
              <input
                type="text"
                placeholder="e.g. Engineering"
                {...register("teamName", { required: true })}
                className="w-full h-12 px-4 text-base text-gray-950 placeholder:text-gray-400 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            {/* Identifier */}
            <div className="flex flex-col gap-2">
              <label className="block text-base font-medium text-gray-950">
                Identifier
              </label>
              <p className="text-sm text-gray-500">
                Used to identify issues from this team (ENG-123)
              </p>
              <input
                type="text"
                placeholder="e.g. ENG"
                {...register("teamIdentifier", { required: true })}
                className="w-full h-12 px-4 text-base text-gray-950 placeholder:text-gray-400 border border-gray-200 rounded-lg outline-none focus:border-blue-600 transition-colors uppercase"
                maxLength={5}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white text-base font-medium rounded-lg transition-colors"
          >
            Create Team
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTeamModal;
