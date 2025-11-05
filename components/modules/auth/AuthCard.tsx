import React from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/auth/brandLogo.png";
import ReuseableAuthButton from "./ReuseableAuthButton";
import bg from "@/public/assets/auth/atuthcardBG.png";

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
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-gray-50">
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `url(${bg.src})`,
          backgroundSize: "90%",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      <div className="relative z-10 w-full max-w-[500px] bg-white rounded-2xl shadow-lg border border-gray-200 p-14">
        <div className="flex flex-col gap-6">
          <div className="flex justify-center">
            <Image
              src={logo}
              alt="OfficeSync Logo"
              width={145}
              height={52}
              className="object-contain"
            />
          </div>

          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-[32px] font-medium text-gray-950 leading-tight">
              Welcome to View Point
            </h1>
            <p className="text-[18px] font-normal text-gray-500">
              Project management made easy
            </p>
          </div>
        </div>

        <div className="my-12">
          <ReuseableAuthButton buttonName={buttonText} />
        </div>

        <div className="space-y-6">
          <p className="text-gray-500 text-[16px] text-center leading-relaxed">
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
  );
};

export default AuthCard;
