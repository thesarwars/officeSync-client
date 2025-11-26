/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import Image from "next/image";
import EmojiPicker from "emoji-picker-react";
import { toast } from "sonner";
import backIcon from "@/public/assets/onboarding/back.png";
import teamIcon from "@/public/assets/onboarding/team.png";
import ReusableInput from "@/components/ui/ReusableInput";
import StepIndicator from "./StepIndicator";

interface CreateTeamPageProps {
  form: UseFormReturn<any>;
  onNext: (data: any) => void;
  onBack: () => void;
  onSkip: () => void;
  currentStep: number;
  totalSteps: number;
}

const CreateTeamPage: React.FC<CreateTeamPageProps> = ({
  form,
  onNext,
  onBack,
  onSkip,
  currentStep,
  totalSteps,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;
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
    onNext(formData);
  };

  return (
    <div className="w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back to previous step"
        className="mb-8 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <Image src={backIcon} alt="Back" width={20} height={20} />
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

        <div className="space-y-6 w-lg h-[220px]">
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
          <div className="flex items-center justify-between">
            <label className="block text-base font-normal text-gray-950">
              Team Name
            </label>
            <div className="w-[252px]">
              <ReusableInput
                placeholder="e.g. Engineering"
                register={register}
                name="teamName"
                error={errors.teamName}
                className="w-[252px]"
                inputClassName="w-[252px]"
              />
            </div>
          </div>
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
              <ReusableInput
                placeholder="e.g. ENG"
                register={register}
                name="teamIdentifier"
                error={errors.teamIdentifier}
                className="w-[252px]"
                inputClassName="w-[252px]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          <button type="submit" className="onboard-btn">
            Create Team
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            I&lsquo;ll do this later
          </button>
          <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        </div>
      </form>
    </div>
  );
};

export default CreateTeamPage;
