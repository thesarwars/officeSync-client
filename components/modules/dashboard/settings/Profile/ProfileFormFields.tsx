import React from "react";
import TimezoneSelect from "react-timezone-select";
import ArrowSVGComponent from "@/public/assets/settings/ArrowDown";
import { UseFormRegister, FieldErrors, UseFormSetValue } from "react-hook-form";
import { ProfileUpdateValues } from "@/schemas/profileUpdateSchema";

interface ProfileFormFieldsProps {
  register: UseFormRegister<ProfileUpdateValues>;
  errors: FieldErrors<ProfileUpdateValues>;
  setValue: UseFormSetValue<ProfileUpdateValues>;
  selectedTimezone: { value: string; label: string };
  setSelectedTimezone: (tz: { value: string; label: string }) => void;
  disabled?: boolean;
}

export const ProfileFormFields: React.FC<ProfileFormFieldsProps> = ({
  register,
  errors,
  setValue,
  selectedTimezone,
  setSelectedTimezone,
  disabled = false,
}) => {
  return (
    <>
      {/* Full Name Field */}
      <div className="flex flex-col gap-2 pt-5 md:pt-0">
        <label className="text-base text-gray-950 h-6">
          Full Name
        </label>
        <input
          {...register("displayName")}
          disabled={disabled}
          className={`w-full lg:w-[560px] xl:w-[600px] h-12 p-3.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
            disabled ? "bg-gray-50 text-gray-500 cursor-not-allowed" : "bg-white"
          }`}
        />
        {errors.displayName && (
          <p className="text-sm text-red-600">{errors.displayName?.message}</p>
        )}
      </div>

      {/* Email Field */}
      <div className="flex flex-col gap-2">
        <label className="text-base text-gray-950 h-6">
          Email
        </label>
        <input
          {...register("email")}
          type="email"
          disabled={disabled}
          className={`w-full lg:w-[560px] xl:w-[600px] h-12 p-3.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
            disabled ? "bg-gray-50 text-gray-500 cursor-not-allowed" : "bg-white"
          }`}
        />
        {errors.email && (
          <p className="text-sm text-red-600">{errors.email?.message}</p>
        )}
      </div>

      {/* Timezone Field */}
      <div className="flex flex-col gap-2">
        <label className="text-base text-gray-950 h-6">Timezone</label>
        <div className="relative w-full lg:w-[560px] xl:w-[600px]">
          <TimezoneSelect
            value={selectedTimezone}
            onChange={(tz) => {
              setSelectedTimezone(tz);
              setValue("timezone", tz.value, { shouldValidate: true });
            }}
            styles={{
              control: (base) => ({
                ...base,
                width: "100%",
                height: "48px",
                padding: "0 7px",
                borderRadius: "8px",
                backgroundColor: "white",
                borderColor: "#E5E7EB",
                "&:hover": {
                  borderColor: "#E5E7EB",
                },
              }),
            }}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <ArrowSVGComponent className="w-5 h-5" />
          </div>
        </div>
        {errors.timezone && (
          <p className="text-sm text-red-600">{errors.timezone?.message}</p>
        )}
      </div>
    </>
  );
};
