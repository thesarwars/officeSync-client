import React from "react";
import Image from "next/image";
import { Member } from "./types";

interface MinimizedChatProps {
    member: Member;
    onClick: () => void;
    position: number;
}

export const MinimizedChat: React.FC<MinimizedChatProps> = ({
    member,
    onClick,
    position,
}) => {
    const rightPosition = 20 + position * 60;

    return (
        <div
            onClick={onClick}
            className="hidden sm:block fixed bottom-10 cursor-pointer hover:scale-105 transition-transform z-40"
            style={{ right: `${rightPosition}px` }}
        >
            <div className="relative">
                <Image
                    src={member.avatar}
                    alt={member.name}
                    width={52}
                    height={52}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-white shadow-lg"
                />
                {member.isActive && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
            </div>
        </div>
    );
};
