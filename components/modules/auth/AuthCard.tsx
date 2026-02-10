
"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/auth/brandLogo.png";
import ReuseableAuthButton from "./ReuseableAuthButton";
import { useAuthenticateMutation } from "@/lib/api/authApi";
import { useDispatch } from "react-redux";
import { setAuthAction } from "@/lib/slice/authSlice";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

interface AuthCardProps {
  buttonText: string;
  linkText: string;
  linkHref: string;
  linkLabel: string;
  action?: "login" | "signup";
}

const AuthCard: React.FC<AuthCardProps> = ({
  buttonText,
  linkText,
  linkHref,
  linkLabel,
  action = "login",
}) => {
  const [authenticate, { isLoading }] = useAuthenticateMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  // const actionfromstore = useSelector((state: RootState) => state.auth.action);
  // console.log("actionfromstore", actionfromstore);

  const handleAuth = async () => {
    try {
      // Get redirectTo from URL params
      const redirectTo = searchParams.get('redirectTo');
      
      const response = await authenticate({ 
        action, 
        redirectTo: redirectTo ? `${window.location.origin}${redirectTo}` : undefined 
      }).unwrap();
      
      if (response?.success && response?.data) {
        // console.log("action", response.data.action);
        dispatch(setAuthAction(response.data.action));    
        router.push(response.data.authUrl);
      }else{
        toast.error(response?.message || "Failed to authenticate. Please try again.")
      }
    } catch (error) {
      console.error("Authentication failed:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center md:justify-center px-4 md:py-4 py-12 bg-white">
      <div className="w-full max-w-[500px] bg-white rounded-2xl md:border md:border-gray-200 border-none p-2 md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow:none flex flex-col flex-1 md:flex-none">
        {" "}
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
              Welcome to View Point
            </h1>
            <p className="md:text-[18px] text-[14px] font-normal text-gray-500">
              Project management made easy
            </p>
          </div>
          <div className="md:my-12 my-6 ">
            <div onClick={handleAuth}>
               <ReuseableAuthButton buttonName={isLoading ? "Loading..." : buttonText} />
            </div>
          </div>
          <div className="md:space-y-6 space-y-4 w-[260px] md:w-full mx-auto">
            <p className="text-gray-500 text-[16px] text-center leading-relaxed">
              By signing in, you agree to our{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>
              .
            </p>
            <p className="text-[16px] text-gray-500 text-center">
              {linkLabel}{" "}
              <Link
                href={linkHref}
                className="text-blue-600 hover:underline font-medium"
              >
                {linkText}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthCard;
