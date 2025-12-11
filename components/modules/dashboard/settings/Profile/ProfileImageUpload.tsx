import React from "react";
import Image from "next/image";
import demoProfilePicture from "@/public/assets/settings/Avatar.png";
import Alert from "@/public/assets/settings/Alert";
import UploadsSVGComponent from "@/public/assets/settings/Uploads";

interface ProfileImageUploadProps {
  profileImage: string | null;
  onImageSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

export const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  profileImage,
  onImageSelect,
  onRemove,
}) => {
  return (
    <div className="flex md:flex-row flex-col gap-4">
      {/* Profile Image */}
      <div className="flex md:flex-col flex-row items-center justify-between gap-4">
        <div className="w-20 h-20 rounded-full overflow-hidden shrink-0">
          <Image
            src={profileImage || demoProfilePicture}
            alt="Profile"
            width={80}
            height={80}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Mobile Remove Button - Next to Image */}
        <div className="md:hidden block">
          <button
            type="button"
            onClick={onRemove}
            className="w-[81px] h-10 px-3.5 py-2.5 rounded-lg text-[14px] text-gray-600 bg-gray-100 hover:bg-gray-200"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center gap-2">
          <label
            htmlFor="profile-upload"
            className="md:w-[142px] w-full justify-center md:justify-start h-10 px-3.5 py-2.5 border border-gray-200 rounded-lg text-[14px] text-gray-500 cursor-pointer flex items-center gap-2 hover:bg-gray-50"
          >
            <UploadsSVGComponent className="w-5 h-5" />
            Select Image
          </label>
          <input
            id="profile-upload"
            type="file"
            accept="image/*"
            onChange={onImageSelect}
            className="hidden"
          />

          {/* Desktop Remove Button */}
          <div className="hidden md:block">
            <button
              type="button"
              onClick={onRemove}
              className="w-[81px] h-10 px-3.5 py-2.5 rounded-lg text-[14px] text-gray-600 bg-gray-100 hover:bg-gray-200"
            >
              Remove
            </button>
          </div>
        </div>

        <div className="flex gap-2 items-center h-5">
          <Alert className="w-5 h-5" />
          <span className="text-[14px] text-gray-500">
            Recommended size at least 256x256px
          </span>
        </div>
      </div>
    </div>
  );
};
