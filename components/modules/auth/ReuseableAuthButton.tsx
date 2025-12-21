import Image from "next/image";
import React from "react";
import outlookIcon from "@/public/assets/auth/outlookIcon.png";

const ReuseableAuthButton = ({ buttonName }: { buttonName: string }) => {
  return (
    <div>
      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer">
        <Image
          src={outlookIcon}
          alt="Outlook Icon"
          width={20}
          height={20}
          className="object-contain"
        />
        <span className="md:text-[16px] text-[14px] font-medium">{buttonName}</span>
      </button>
    </div>
  );
};

export default ReuseableAuthButton;
