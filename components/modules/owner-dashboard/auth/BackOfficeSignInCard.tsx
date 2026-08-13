"use client";

import React, { useCallback, useMemo } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import logo from "@/public/assets/auth/brandLogo.png";
import ReusableInput from "@/components/ui/ReusableInput";
import { useBackofficeLoginMutation } from "@/lib/api/backofficeApi";
import { setBackofficeStaff } from "@/lib/slice/backofficeUserSlice";
import { setBackofficeTokensInCookies } from "@/services/backofficeAuthServices";
import { BACKOFFICE_HOME } from "../routes";

interface BackOfficeSignInFormValues {
  email: string;
  password: string;
}

// Shape RTK Query's mutation rejection takes when it comes out of
// helpers/axios/backofficeBaseQuery.ts — `{ status, data }`, mirroring
// FetchBaseQueryError. The base query's ErrorType generic is `unknown`, so this is a
// local, minimal cast rather than an import.
interface BackofficeApiError {
  status?: number;
}

const DEFAULT_REDIRECT = BACKOFFICE_HOME;

// `redirectTo` is attacker-controlled (it comes straight off the URL), so it may only
// ever send the browser somewhere inside the back-office namespace on this origin.
// Validate by actually parsing it as a URL and comparing origin + pathname prefix —
// never by regexing the raw string, which is trivially spoofable
// (e.g. "/backOfficeEvil" or "https://evil.example.com/backOffice").
const getSafeRedirectPath = (redirectTo: string | null): string => {
  if (!redirectTo) return DEFAULT_REDIRECT;

  try {
    const url = new URL(redirectTo, window.location.origin);
    // The prefix needs a trailing slash to make it a path-segment boundary. A bare
    // `startsWith("/backOffice")` also accepts "/backOfficeEvil" — same origin, so not an
    // open redirect, but a path the proxy.ts gate does NOT protect, which means the two
    // prefix checks would disagree about what counts as back-office. Bare "/backOffice"
    // itself has no page, so it falls through to BACKOFFICE_HOME rather than 404ing.
    if (
      url.origin === window.location.origin &&
      url.pathname.startsWith("/backOffice/")
    ) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    // Malformed input — fall through to the default below.
  }

  return DEFAULT_REDIRECT;
};

// Distinct, deliberately non-leaky copy per status — see STORY-038. The backend does
// not distinguish "unknown email" from "wrong password" (both are 401), and 429 does
// not distinguish an account lock from an IP/identity throttle. The client must not
// imply it knows more than that.
const STATUS_MESSAGES: Record<number, string> = {
  401: "Invalid email or password.",
  429: "Too many failed attempts. Please try again in a few minutes.",
  403: "This account is not active.",
  503: "The back office is not configured. Contact an administrator.",
};

const getErrorMessage = (error: unknown): string => {
  const status = (error as BackofficeApiError)?.status;
  if (status !== undefined && STATUS_MESSAGES[status]) {
    return STATUS_MESSAGES[status];
  }
  return "Sign in failed. Please try again.";
};

const BackOfficeSignInCard: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BackOfficeSignInFormValues>();
  const [backofficeLogin, { isLoading, reset }] = useBackofficeLoginMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTo = useMemo(
    () => searchParams.get("redirectTo"),
    [searchParams]
  );

  const onSubmit = useCallback(
    async (values: BackOfficeSignInFormValues) => {
      try {
        const response = await backofficeLogin({
          email: values.email.trim(),
          password: values.password,
        }).unwrap();

        const { accessToken, refreshToken, mustChangePassword, profile } =
          response;

        await setBackofficeTokensInCookies(accessToken, refreshToken);
        dispatch(setBackofficeStaff({ ...profile, mustChangePassword }));
        // Drop the mutation result now the tokens are in cookies. RTK Query retains a
        // fulfilled mutation's payload in the store until the hook unmounts, which would
        // leave the refresh token — deliberately httpOnly at rest — sitting in
        // JS-reachable state and in any Redux DevTools recording.
        reset();

        router.push(
          mustChangePassword
            ? "/backOffice/changePassword"
            : getSafeRedirectPath(redirectTo)
        );
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
    [backofficeLogin, dispatch, reset, redirectTo, router]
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
              Back Office Sign In
            </h1>
            <p className="md:text-[18px] text-[14px] font-normal text-gray-500">
              Staff access only
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="md:my-12 my-6 flex flex-col gap-4"
          >
            <ReusableInput<BackOfficeSignInFormValues>
              label="Email"
              type="email"
              placeholder="you@company.com"
              register={register}
              name="email"
              error={errors.email}
              validation={{ required: "Email is required" }}
            />
            <ReusableInput<BackOfficeSignInFormValues>
              label="Password"
              type="password"
              placeholder="Enter your password"
              register={register}
              name="password"
              error={errors.password}
              validation={{ required: "Password is required" }}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span className="md:text-[16px] text-[14px] font-medium">
                {isLoading ? "Signing in..." : "Sign in"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BackOfficeSignInCard;
