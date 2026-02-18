/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setTeamId } from "@/lib/slice/onboardingSlice";
import { IoClose } from "react-icons/io5";
import { useForm } from "react-hook-form";
import Image from "next/image";
import { toast } from "sonner";
// import backIcon from "@/public/assets/onboarding/back.png";
import teamIcon from "@/public/assets/onboarding/team.png";
import ReusableInput from "@/components/ui/ReusableInput";
import StepIndicator from "./StepIndicator";
import TeamIconsModal from "../../shared/Teams/TeamIconsModal";
import { getTeamIcon } from "../../shared/Teams/teamIcons";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createTeamSchema } from "@/schemas/onboardingSchema";
import { clearSession } from "@/helpers/sessionHelper";

type CreateTeamData = z.infer<typeof createTeamSchema>;

interface CreateTeamPageProps {
  createTeamAction: (data: any) => Promise<any>;
  currentStep: number;
}

const CreateTeamPage: React.FC<CreateTeamPageProps> = ({
  createTeamAction,
  currentStep,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string>("");
  const [showIconModal, setShowIconModal] = useState<boolean>(false);

  const form = useForm<CreateTeamData>({
    resolver: zodResolver(createTeamSchema),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const handleIconSelect = (iconName: string) => {
    setSelectedIcon(iconName);
    setShowIconModal(false);
  };

  const handleFormSubmit = async (data: CreateTeamData) => {
    setIsLoading(true);
    try {
      // Map schema: { teamName, teamIdentifier, teamIcon } -> API: { name, identifier, icon }
      const payload = {
        name: data.teamName,
        identifier: data.teamIdentifier,
        icon: selectedIcon,
      };

      const res = await createTeamAction(payload);
      
      if (res?.statusCode === 401) {
        await clearSession();
        return;
      }
      
      if (res?.data?.id) {
        dispatch(setTeamId(res.data.id));
      }

        
      if (!res || res.success === false) {
        toast.error(res?.message || "Failed to create team.");
        return;
      }
      toast.success("Team created successfully!");
      router.push("/onboarding/invite");
    } catch (error: any) {
      console.error("Create team error:", error);
      toast.error(error.message || "Failed to create team.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSkip = () => {
    router.push("/onboarding/invite");
  };

  // const onBack = () => {
  //   router.back();
  // };

  return (
    <div className="w-full max-w-[624px] mx-auto px-0 sm:px-6">
      <div className="bg-white rounded-2xl md:border md:border-gray-200 border-none p-4  md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow-none">
        {/* <button
          type="button"
          onClick={onBack}
          aria-label="Go back to previous step"
          className="mb-6 sm:mb-8 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <Image src={backIcon} alt="Back" width={20} height={20} />
        </button> */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8 sm:space-y-10">
          <div className="space-y-2 text-center">
            <h1 className="text-2xl sm:text-3xl md:text-[32px] font-medium text-gray-950">
              Create a new team
            </h1>
            <p className="text-sm sm:text-[16px] text-gray-950 px-2">
              Create a new team to manage separate cycles, workflows and notifications
            </p>
          </div>

          <div className="space-y-5 sm:space-y-6 min-h-[200px] sm:min-h-[220px]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <label className="block text-sm sm:text-base font-normal text-gray-950">
                Team Icon
              </label>
              <div className="relative pr-0 sm:pr-1">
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
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <label className="block text-sm sm:text-base font-normal text-gray-950">
                Team Name
              </label>
              <div className="w-full sm:w-[252px]">
                <ReusableInput
                  placeholder="e.g. Engineering"
                  register={register}
                  name="teamName"
                  error={errors.teamName}
                  className="w-full sm:w-[252px]"
                  inputClassName="w-full sm:w-[252px]"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <div className="w-full sm:w-[252px]">
                <label className="block text-sm sm:text-base font-normal text-gray-950">
                  Identifier
                </label>
                <p className="text-xs sm:text-sm text-gray-500">
                  Used to identify issues from this team (ENG-123)
                </p>
              </div>
              <div className="w-full sm:w-[252px]">
                <ReusableInput
                  placeholder="e.g. ENG"
                  register={register}
                  name="teamIdentifier"
                  error={errors.teamIdentifier}
                  className="w-full sm:w-[252px]"
                  inputClassName="w-full sm:w-[252px]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <button 
              type="submit" 
              className="onboard-btn disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Create Team"}
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="text-xs sm:text-sm text-gray-500 hover:text-gray-700"
            >
              I&lsquo;ll do this later
            </button>
            <StepIndicator currentStep={currentStep} totalSteps={4} />
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTeamPage;
