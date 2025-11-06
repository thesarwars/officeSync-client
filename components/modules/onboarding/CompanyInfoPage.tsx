/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import InputField from "@/components/ui/InputField";
import SelectField from "@/components/ui/SelectField";
import React from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import StepIndicator from "./StepIndicator";

interface CompanyInfoPageProps {
  form: UseFormReturn<any>;
  onNext: (data: any) => void;
  currentStep: number;
  totalSteps: number;
}

const CompanyInfoPage: React.FC<CompanyInfoPageProps> = ({
  form,
  onNext,
  currentStep,
  totalSteps,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = form;

  const companyTypes = [
    { value: "agency", label: "Agency" },
    { value: "startup", label: "Startup" },
    { value: "nonprofit", label: "Non-profit Organization" },
    { value: "vc", label: "Venture Capital" },
    { value: "other", label: "Other" },
  ];

  const teammateSizes = ["50+", "10-49", "4-9", "2-3", "Only me"];

  return (
    <div className="w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
      <form onSubmit={handleSubmit(onNext)} className="space-y-10">
        <div className="space-y-10">
          <h1 className="text-[32px] font-medium text-gray-950 text-center">
            Tell us about your company
          </h1>

          <div className="space-y-6">
            <InputField
              label="What's your company name?"
              placeholder="Acme"
              error={errors.companyName?.message as string}
              {...register("companyName")}
            />
            <Controller
              name="companyType"
              control={control}
              render={({ field, fieldState }) => (
                <SelectField
                  label="What type of company do you work for?"
                  options={companyTypes}
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            <div className="space-y-2">
              <label className="block text-base font-normal text-gray-950">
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
                    <div className="px-5 py-2.5 border border-gray-200 rounded-full text-sm text-gray-950 peer-checked:bg-blue-50 peer-checked:border-blue-600 peer-checked:text-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2 hover:border-gray-300 transition-colors">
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
            </div>{" "}
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          <button type="submit" className="onboard-btn">
            Next
          </button>
          <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        </div>
      </form>
    </div>
  );
};

export default CompanyInfoPage;
