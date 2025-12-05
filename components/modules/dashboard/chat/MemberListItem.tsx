import React from "react";
import Image from "next/image";
import { User } from "./types";

interface MemberListItemProps {
    user: User;
    onClick: () => void;
}

export const MemberListItem: React.FC<MemberListItemProps> = ({
    user,
    onClick,
}) => {
    return (
        <div
            onClick={onClick}
            className="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-gray-50 cursor-pointer transition-colors"
        >
            <div className="relative shrink-0">
                <Image
                    src={user.avatar}
                    alt={user.name}
                    width={48}
                    height={48}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                />
                {user.isActive && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-gray-900 truncate">
                    {user.name}
                </h4>
                <p className="text-xs text-gray-500">
                    {user.isActive ? "Active now" : "Offline"}
                </p>
            </div>
        </div>
    );
};
