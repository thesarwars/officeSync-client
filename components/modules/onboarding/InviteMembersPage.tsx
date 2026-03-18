/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";

import { MdKeyboardBackspace } from "react-icons/md";
import StepIndicator from "./StepIndicator";
import ReusableSelect from "@/components/ui/ReusableSelect";
import { inviteMembersSchema } from "@/schemas/onboardingSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clearSession } from "@/helpers/sessionHelper";

type InviteMembersData = z.infer<typeof inviteMembersSchema>;

interface InviteMembersPageProps {
  inviteMembersAction: (data: any) => Promise<any>;
  currentStep: number;
}

const InviteMembersPage = ({
  inviteMembersAction,
  currentStep,
}: InviteMembersPageProps) => {
  const router = useRouter();
  const { teamId } = useSelector((state: RootState) => state.onboarding);
  const [isLoading, setIsLoading] = useState(false);
  
  // Initialize form with 3 empty emails
  const form = useForm<InviteMembersData>({
    resolver: zodResolver(inviteMembersSchema),
    defaultValues: {
      teamId: teamId || "",
      emails: [
        { email: "", tenantRole: "member" },
        { email: "", tenantRole: "member" },
        { email: "", tenantRole: "member" },
      ],
    },
  });

  const { register, handleSubmit, control, watch, setValue } = form;

  useEffect(() => {
    if (teamId) {
      setValue("teamId", teamId);
    }
  }, [teamId, setValue]);
  const formEmails = watch("emails") || [];

  const onSubmit = async (data: InviteMembersData) => {
    setIsLoading(true);
    try {
      if (!data.emails || data.emails.length === 0) {
        onSkip();
        return;
      }

      // Filter out empty emails
      const validInvites = data.emails.filter(i => i.email && i.email.trim() !== "");
      
      if (validInvites.length === 0) {
        toast.error("Please enter at least one email to invite members.");
        return;
      }

      // Map to API schema: { invitees: [{ email, tenantRole }], teamId }
      const payload = {
        invitees: validInvites.map((invite) => ({
          email: invite.email,
          tenantRole: (invite.tenantRole || "member").toLowerCase(),
        })),
        teamId: data.teamId,
      };
      // console.log("Invite payload:", payload);

      const response = await inviteMembersAction(payload);
      
      if (response?.statusCode === 401) {
        await clearSession();
        return;
      }

      if (!response || response.success === false || response.statusCode === 409) {
        if (response?.statusCode === 409) {
          const errorMessage = response?.message || "This user is already a member of your organization or belongs to another organization.";
          toast.error(errorMessage);
        } else {
          toast.error(response?.message || "Failed to invite members.");
        }
        return;
      }
      
      // console.log("Invite response:", response);
      
      toast.success("Invitations sent successfully!");
      router.push("/onboarding/start-trial");
    } catch (error: any) {
      console.error("Invite members error:", error);
      toast.error(error.message || "Failed to invite members.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSkip = () => {
    router.push("/onboarding/start-trial");
  };

  const onBack = () => {
    router.back();
  };

  const roleOptions = [
    // { value: "owner", label: "Owner" },
    { value: "admin", label: "Admin" },
    // { value: "manager", label: "Manager" },
    { value: "member", label: "Member" },
  ];

  return (
    <div className="w-full max-w-[624px] mx-auto px-0 sm:px-6">
      <div className="bg-white rounded-2xl md:border md:border-gray-200 border-none p-4  md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow-none">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 sm:mb-8 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <MdKeyboardBackspace size={20} className="text-gray-600" />
        </button>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 sm:space-y-10">
          <div className="w-full text-center">
            <h1 className="text-2xl sm:text-3xl md:text-[32px] font-medium text-gray-950 text-center">
              Invite Team Members to Sell Together
            </h1>
          </div>

          <div className="space-y-3 min-h-[150px] sm:min-h-[168px]">
            {formEmails.map((_, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <input
                  type="email"
                  placeholder="teammate@outlook.com"
                  className="w-full sm:w-[382px] h-11 sm:h-12 px-3 sm:px-3.5 py-3 sm:py-3.5 border border-gray-200 rounded-lg text-xs sm:text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  {...register(`emails.${index}.email`)}
                />
                <div className="w-full sm:w-[118px]">
                  <ReusableSelect
                    options={roleOptions}
                    control={control}
                    name={`emails.${index}.tenantRole`}
                    className="w-full sm:w-[118px]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <button 
              type="submit" 
              className="onboard-btn disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Sending invites..." : "Invite Members"}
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

export default InviteMembersPage;
