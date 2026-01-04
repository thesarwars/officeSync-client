import React from "react";

interface ProfileActionButtonsProps {
  isUpdating: boolean;
  onCancel?: () => void;
}

export const ProfileActionButtons: React.FC<ProfileActionButtonsProps> = ({
  isUpdating,
  onCancel,
}) => {
  return (
    <div className="flex items-center justify-between w-full lg:max-w-[600px] h-10">
      <button
        type="button"
        onClick={onCancel}
        className="w-[74px] h-10 px-[15px] py-2.5 rounded-lg bg-gray-100 text-gray-950 hover:bg-gray-200 text-sm"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isUpdating}
        aria-busy={isUpdating}
        aria-label={isUpdating ? "Saving changes" : "Save changes"}
        className="flex items-center justify-center h-10 px-[15px] py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 text-sm min-w-[65px]"
      >
        {isUpdating ? "Saving..." : "Save"}
      </button>
    </div>
  );
};
