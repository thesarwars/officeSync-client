import React from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/auth/brandLogo.png";
import ReuseableAuthButton from "./ReuseableAuthButton";

interface AuthCardProps {
  buttonText: string;
  linkText: string;
  linkHref: string;
  linkLabel: string;
}

const AuthCard: React.FC<AuthCardProps> = ({
  buttonText,
  linkText,
  linkHref,
  linkLabel,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white  p-4">
      <div className="w-full max-w-[500px] h-[506px] bg-white rounded-2xl shadow-lg border-gray-500 broder-[1px] p-14">
        <div className="flex flex-col gap-6 w-[388px] h-[150px]">
          <div className="flex justify-center">
            <Image
              src={logo}
              alt="OfficeSync Logo"
              width={145}
              height={52}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col gap-2 text-center h-[74px]">
            <h3 className="text-[32px] font-medium text-gray-950 h-[70px]">
              Welcome to View Point
            </h3>
            <p className="text-[18px] font-normal text-gray-500">
              Project management made easy
            </p>
          </div>
        </div>

        <div className="my-12">
          <ReuseableAuthButton buttonName={buttonText} />
        </div>

        <div className="w-[388px] h-24">
          <div className="w-full h-12 mb-6">
            <p className="text-gray-500 text-[16px] text-center">
              By sign in, you agree to our{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>
              .
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 text-center">
              {linkLabel}{" "}
              <Link
                href={linkHref}
                className="text-blue-600 text-[16px] hover:underline font-medium"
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
