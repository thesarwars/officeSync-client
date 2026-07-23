"use client";

import React, { useState } from "react";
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
  /** For the profile button: shown as a first-letter avatar when there is no (or a broken) image. */
  fallbackLabel?: string;
  href?: string;
  onClick?: () => void;
  isActive?: boolean;
  badgeCount?: number;
}

export const IconButton = ({
  IconComponent,
  isProfile = false,
  imageSrc,
  fallbackLabel,
  href,
  onClick,
  isActive = false,
  badgeCount = 0,
}: IconButtonProps) => {
  // Track image load failures so a broken avatar URL falls back to the initial.
  // Reset the error when the src changes (React's "adjust state during render" pattern)
  // so a newly-set avatar isn't stuck showing the initial from a previous broken URL.
  const [imgError, setImgError] = useState(false);
  const [trackedSrc, setTrackedSrc] = useState(imageSrc);
  if (trackedSrc !== imageSrc) {
    setTrackedSrc(imageSrc);
    setImgError(false);
  }

  const initial = fallbackLabel?.trim().charAt(0).toUpperCase();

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
      {imageSrc && !imgError ? (
        <Image
          src={imageSrc}
          alt={fallbackLabel || "Profile"}
          width={isProfile ? 40 : 32}
          height={isProfile ? 40 : 32}
          onError={() => setImgError(true)}
          className={`${isProfile ? "w-10 h-10" : "w-8 h-8"} rounded-full object-cover`}
        />
      ) : isProfile && initial ? (
        <span
          className={`${isProfile ? "w-10 h-10 text-base" : "w-8 h-8 text-sm"} rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold select-none`}
        >
          {initial}
        </span>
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
