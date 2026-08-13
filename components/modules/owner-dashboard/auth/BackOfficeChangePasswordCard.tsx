"use client";

import React, { useCallback } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import logo from "@/public/assets/auth/brandLogo.png";
import ReusableInput from "@/components/ui/ReusableInput";
import { useBackofficeChangePasswordMutation } from "@/lib/api/backofficeApi";
import { useAppDispatch } from "@/lib/hook";
import { updateBackofficeStaff } from "@/lib/slice/backofficeUserSlice";
import { BACKOFFICE_HOME } from "../routes";

interface BackOfficeChangePasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// Shape RTK Query's mutation rejection takes when it comes out of
// helpers/axios/backofficeBaseQuery.ts — `{ status, data }`, mirroring
// BackOfficeSignInCard's local error type. The base query's ErrorType generic is
// `unknown`, so this is a local, minimal cast rather than an import.
interface BackofficeApiError {
  status?: number;
  data?: { message?: string };
}

// 401 = wrong current password. 400 carries the backend's 12-128 / 3-of-4 password
// policy message — surfaced verbatim, never restated or second-guessed here, since the
// policy lives in exactly one place (the backend).
const getErrorMessage = (error: unknown): string => {
  const err = error as BackofficeApiError;
  if (err?.status === 401) {
    return "Your current password is incorrect.";
  }
  if (err?.status === 400) {
    return err?.data?.message || "That password doesn't meet the policy requirements.";
  }
  return "Failed to change password. Please try again.";
};

const BackOfficeChangePasswordCard: React.FC = () => {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<BackOfficeChangePasswordFormValues>();
  const [changePassword, { isLoading }] = useBackofficeChangePasswordMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const onSubmit = useCallback(
    async (values: BackOfficeChangePasswordFormValues) => {
      try {
        await changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }).unwrap();

        // The forced-rotation gate in BackOfficeLayout reads `mustChangePassword` off
        // this slice as its fast path — clear it locally so the redirect below isn't
        // immediately bounced back here by a stale value.
        dispatch(updateBackofficeStaff({ mustChangePassword: false }));
        toast.success("Password updated.");
        router.push(BACKOFFICE_HOME);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
    [changePassword, dispatch, router]
  );

  return (
    <div className="min-h-screen flex flex-col items-center md:justify-center px-4 md:py-4 py-12 bg-white">
      <div className="w-full max-w-[500px] bg-white rounded-2xl md:border md:border-gray-200 border-none p-2 md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow:none flex flex-col flex-1 md:flex-none">
        <div className="flex flex-col pb-6">
          <div className="flex md:justify-center justify-start">
            <Image
              src={logo}
              alt="OfficeSync Logo"
              width={145}
              height={52}
              className="object-contain"
            />
          </div>
        </div>

        {/* content div */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="md:text-[32px] text-[24px] font-medium text-gray-950 leading-tight">
              Update your password
            </h1>
            <p className="md:text-[18px] text-[14px] font-normal text-gray-500">
              Your account requires a new password before you can continue.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="md:my-12 my-6 flex flex-col gap-4"
          >
            <ReusableInput<BackOfficeChangePasswordFormValues>
              label="Current password"
              type="password"
              placeholder="Enter your current password"
              register={register}
              name="currentPassword"
              error={errors.currentPassword}
              validation={{ required: "Current password is required" }}
            />
            <ReusableInput<BackOfficeChangePasswordFormValues>
              label="New password"
              type="password"
              placeholder="Enter a new password"
              register={register}
              name="newPassword"
              error={errors.newPassword}
              validation={{ required: "New password is required" }}
            />
            <ReusableInput<BackOfficeChangePasswordFormValues>
              label="Confirm new password"
              type="password"
              placeholder="Re-enter your new password"
              register={register}
              name="confirmNewPassword"
              error={errors.confirmNewPassword}
              validation={{
                required: "Please confirm your new password",
                validate: (value: string) =>
                  value === getValues("newPassword") || "Passwords do not match",
              }}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span className="md:text-[16px] text-[14px] font-medium">
                {isLoading ? "Updating..." : "Update password"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BackOfficeChangePasswordCard;
