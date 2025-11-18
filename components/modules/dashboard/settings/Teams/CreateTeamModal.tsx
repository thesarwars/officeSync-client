/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { useForm } from "react-hook-form";
import Image from "next/image";
import { toast } from "sonner";
import EmojiPicker from "emoji-picker-react";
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

  const [selectedEmoji, setSelectedEmoji] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);

  const handleEmojiClick = (emojiData: any) => {
    setSelectedEmoji(emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleFormSubmit = (data: any) => {
    const formData = { ...data, teamIcon: selectedEmoji };
    console.log(formData);
    toast.success("Team created successfully!");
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
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="w-[46px] h-[46px] flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {selectedEmoji ? (
                    <span className="text-3xl border border-gray-200 bg-gray-50 rounded-lg p-1">
                      {selectedEmoji}
                    </span>
                  ) : (
                    <Image src={teamIcon} alt="Team" width={46} height={46} />
                  )}
                </button>
                {showEmojiPicker && (
                  <div className="absolute top-12 right-0 z-10">
                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                  </div>
                )}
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
    </div>
  );
};

export default CreateTeamModal;
