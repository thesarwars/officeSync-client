"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export interface TopbarIconProps extends React.SVGProps<SVGSVGElement> {
  color?: string;
  size?: number;
}

export interface IconButtonProps {
  IconComponent?: React.ComponentType<TopbarIconProps>;
  isProfile?: boolean;
  imageSrc?: string;
  href?: string;
  onClick?: () => void;
  isActive?: boolean;
  badgeCount?: number;
}

export const IconButton = ({
  IconComponent,
  isProfile = false,
  imageSrc,
  href,
  onClick,
  isActive = false,
  badgeCount = 0,
}: IconButtonProps) => {
  const content = (
    <div
      className={`
      w-12 h-12 flex items-center justify-center rounded-full cursor-pointer
      transition-colors relative
      ${isProfile
          ? `bg-gray-50 border-2 ${isActive ? "border-blue-600" : "border-white"}`
          : isActive
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-white border border-gray-200 hover:bg-gray-50"
        }
    `}
      onClick={onClick}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt="Profile"
          width={isProfile ? 40 : 32}
          height={isProfile ? 40 : 32}
         
          className={`${isProfile ? "w-10 h-10" : "w-8 h-8"} rounded-full object-cover`}
        />
      ) : IconComponent ? (
        <IconComponent
          color={isProfile && isActive ? "#2563eb" : isActive ? "#ffffff" : "#6b7280"}
          size={isProfile ? 24 : 20}
          width={isProfile ? 24 : 20}
          height={isProfile ? 24 : 20}
        />
      ) : null}
      
      {badgeCount > 0 && (
        <div className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold border-2 border-white">
          {badgeCount > 99 ? '99+' : badgeCount}
        </div>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};
