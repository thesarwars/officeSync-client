"use client";

import React, { useState } from "react";
import Image from "next/image";

interface UserAvatarProps {
  src?: string | null;
  /** Used for the alt text and, when there is no usable image, the initial. */
  name?: string | null;
  /** Rendered size in px. */
  size?: number;
  className?: string;
}

/**
 * A user's photo, falling back to their first letter.
 *
 * Avatar URLs come from Microsoft Graph and go stale, so a missing image is not
 * the only failure to handle — a present-but-broken `src` has to fall back too,
 * which is what the `onError` flag does.
 */
export const UserAvatar = ({ src, name, size = 32, className = "" }: UserAvatarProps) => {
  // Reset the error when the src changes (React's "adjust state during render"
  // pattern) so a newly-set avatar isn't stuck on a previous URL's failure.
  const [imgError, setImgError] = useState(false);
  const [trackedSrc, setTrackedSrc] = useState(src);
  if (trackedSrc !== src) {
    setTrackedSrc(src);
    setImgError(false);
  }

  if (src && !imgError) {
    return (
      <Image
        src={src}
        alt={name || "Avatar"}
        width={size}
        height={size}
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className={`rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  const initial = name?.trim().charAt(0).toUpperCase();

  return (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
      className={`rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold select-none shrink-0 ${className}`}
      title={name || undefined}
    >
      {initial || "?"}
    </span>
  );
};

export default UserAvatar;
