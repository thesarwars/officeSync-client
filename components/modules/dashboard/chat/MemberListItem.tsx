import React from "react";
import Image from "next/image";
import { Member } from "./types";

interface MemberListItemProps {
    member: Member;
    onClick: () => void;
}

export const MemberListItem: React.FC<MemberListItemProps> = ({
    member,
    onClick,
}) => {
    return (
        <div
            onClick={onClick}
            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
        >
            <div className="relative">
                <Image
                    src={member.avatar}
                    alt={member.name}
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover"
                />
                {member.isActive && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-gray-900 truncate">
                    {member.name}
                </h4>
                <p className="text-xs text-gray-500">
                    {member.isActive ? "Active now" : "Offline"}
                </p>
            </div>
        </div>
    );
};
