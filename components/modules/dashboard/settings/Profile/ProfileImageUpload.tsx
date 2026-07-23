import React, { useMemo, useState } from "react";
import Image from "next/image";
// import Alert from "@/public/assets/settings/Alert";
// import UploadsSVGComponent from "@/public/assets/settings/Uploads";

interface ProfileImageUploadProps {
  profileImage: string | null;
  onImageSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  disabled?: boolean;
  userName?: string;
}

export const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  profileImage,
  // onImageSelect,
  onRemove,
  disabled = false,
  userName = "",
}) => {
  const initials = useMemo(() => {
    if (!userName) return "U";
    const names = userName.trim().split(" ");
    if (names.length === 0) return "U";
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }, [userName]);

  // Fall back to initials when the image URL is broken, resetting on src change.
  const [imgError, setImgError] = useState(false);
  const [trackedSrc, setTrackedSrc] = useState(profileImage);
  if (trackedSrc !== profileImage) {
    setTrackedSrc(profileImage);
    setImgError(false);
  }

  return (
    <div className="flex md:flex-row flex-col gap-4 pt-5">
      {/* Profile Image */}
      <div className="flex md:flex-col flex-row items-center justify-between gap-4">
        <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border border-gray-100">
          {profileImage && !imgError ? (
            <Image
              src={profileImage}
              alt={userName || "Profile"}
              width={80}
              height={80}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#6366F1] text-white text-2xl font-bold">
              {initials}
            </div>
          )}
        </div>

        {/* Mobile Remove Button - Next to Image */}
        <div className="md:hidden block">
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className={`w-[81px] h-10 px-3.5 py-2.5 rounded-lg text-[14px] text-gray-600 bg-gray-100 ${
              disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200"
            }`}
          >
            Remove
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center gap-2">
          {/* <label
            htmlFor="profile-upload"
            className={`md:w-[142px] w-full justify-center md:justify-start h-10 px-3.5 py-2.5 border border-gray-200 rounded-lg text-[14px] text-gray-500 flex items-center gap-2 ${
              disabled
                ? "opacity-50 cursor-not-allowed bg-gray-50"
                : "cursor-pointer hover:bg-gray-50"
            }`}
          >
            <UploadsSVGComponent className="w-5 h-5" />
            Select Image
          </label>
          <input
            id="profile-upload"
            type="file"
            accept="image/*"
            onChange={onImageSelect}
            disabled={disabled}
            className="hidden"
          /> */}

          {/* Desktop Remove Button */}
          {/* <div className="hidden md:block">
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className={`w-[81px] h-10 px-3.5 py-2.5 rounded-lg text-[14px] text-gray-600 bg-gray-100 ${
                disabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-200"
              }`}
            >
              Remove
            </button>
          </div> */}
        </div>

        {/* <div className="flex gap-2 items-center h-5">
          <Alert className="w-5 h-5" />
          <span className="text-[14px] text-gray-500">
            Recommended size at least 256x256px
          </span>
        </div> */}
      </div>
    </div>
  );
};
