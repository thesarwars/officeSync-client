/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import StepIndicator from "./StepIndicator";
import { zodResolver } from "@hookform/resolvers/zod";
import { companyInfoSchema } from "@/schemas/onboardingSchema";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clearSession } from "@/helpers/sessionHelper";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { setTokenInCookies } from "@/services/authServices";
import { setUser } from "@/lib/slice/userSlice";

type CompanyInfoData = z.infer<typeof companyInfoSchema>;

interface CompanyInfoPageProps {
  setupTenantAction: (data: any) => Promise<any>;
  currentStep: number;
}

const CompanyInfoPage = ({
  setupTenantAction,
  currentStep,
}: CompanyInfoPageProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
    const dispatch = useDispatch();
  const currentUser = useSelector((state: RootState) => state.user.user);

  const form = useForm<CompanyInfoData>({
    resolver: zodResolver(companyInfoSchema),
    mode: "onChange",
    defaultValues: {
      companyName: "",
      companyType: "",
      teamSize: "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (data: CompanyInfoData) => {
    setIsLoading(true);
    try {
      // Map data to match API schema: { name, companyType, teamSize }
      const payload = {
        name: data.companyName,
        companyType: data.companyType,
        teamSize: data.teamSize,
      };
      
      const res = await setupTenantAction(payload);
      
      if (res?.statusCode === 401) {
        await clearSession();
        return;
      }

      
      // if (!res || res.success === false) {
      //   toast.error(res?.message || "Failed to setup tenant.");
      //   return;
      // }
       if (res && (res?.success || res?.data)) {
        const { accessToken, refreshToken, tenant } = res?.data;

     
        if (accessToken) {
          await setTokenInCookies(accessToken, refreshToken);
        }
        if (currentUser) {
          const updatedUser = {
            ...currentUser,
            tenant: tenant,
            tenantId: tenant.id
          };
          dispatch(setUser(updatedUser));
        }

        toast.success("Organization details saved successfully!");
        router.push("/onboarding/team");
      } else {
        toast.error(res?.message || "Failed to setup tenant.");
      }
 
      toast.success("Organization details saved successfully!");
      router.push("/onboarding/team");
    } catch (error: any) {
      console.error("Setup tenant error:", error);
      toast.error(error.message || "Failed to setup tenant.");
    } finally {
      setIsLoading(false);
    }
  };

  const companyTypes = [
    { value: "agency", label: "Agency" },
    { value: "startup", label: "Startup" },
    { value: "nonprofit", label: "Non-profit Organization" },
    { value: "vc", label: "Venture Capital" },
    { value: "other", label: "Other" },
  ];

  const teammateSizes = ["50+", "10-49", "4-9", "2-3", "Only me"];

  return (
    <div className="w-full max-w-[624px] mx-auto px-0 md:px-6">
      <div className="bg-white rounded-2xl md:border md:border-gray-200 border-none p-4  md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow-none">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 sm:space-y-10">
          <div className="space-y-8 sm:space-y-10">
            <h1 className="text-2xl sm:text-3xl md:text-[32px] font-medium text-gray-950 text-center">
              Tell us about your company
            </h1>

            <div className="space-y-5 sm:space-y-6">
              <ReusableInput
                label="What's your company name?"
                placeholder="Acme"
                register={register}
                name="companyName"
                inputClassName="w-full"
                error={errors.companyName}
              />
              <ReusableSelect
                label="What type of company do you work for?"
                options={companyTypes}
                control={control}
                name="companyType"
                className="w-full "
                error={errors.companyType}
              />
              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-normal text-gray-950">
                  How many teammates will use folk?
                </label>
                <div className="flex gap-2 flex-wrap">
                  {teammateSizes.map((size) => (
                    <label key={size} className="cursor-pointer">
                      <input
                        type="radio"
                        value={size}
                        {...register("teamSize")}
                        className="peer sr-only"
                      />
                      <div className="px-4 sm:px-5 py-2 sm:py-2.5 border border-gray-200 rounded-full text-xs sm:text-sm text-gray-950 peer-checked:bg-blue-50 peer-checked:border-blue-600 peer-checked:text-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2 hover:border-gray-300 transition-colors">
                        {size}
                      </div>
                    </label>
                  ))}
                </div>
                {errors.teamSize && (
                  <p className="text-sm text-red-600">
                    {errors.teamSize.message as string}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <button 
              type="submit" 
              className="onboard-btn disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Saving..." : "Next"}
            </button>
            <StepIndicator currentStep={currentStep} totalSteps={4} />
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyInfoPage;
