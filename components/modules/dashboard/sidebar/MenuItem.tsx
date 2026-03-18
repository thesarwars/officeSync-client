import Link from "next/link";
import React from "react";

interface MenuItemProps {
    IconComponent: React.ComponentType<
        React.SVGProps<SVGSVGElement> & { color?: string }
    >;
    label: string;
    hasPlus?: boolean;
    href?: string;
    isActive: boolean;
    isCollapsed?: boolean;
    onClick?: () => void;
    onPlusClick?: () => void;
    badgeCount?: number;
}

const MenuItem = ({
    IconComponent,
    label,
    hasPlus = false,
    href,
    isActive,
    isCollapsed = false,
    onClick,
    onPlusClick,
    badgeCount = 0,
}: MenuItemProps) => {
    const content = (
        <div
            className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"
                } h-12 px-3 cursor-pointer rounded-lg transition-colors group ${isActive
                    ? "bg-blue-50 text-blue-600"
                    : "hover:bg-gray-50 hover:text-gray-700 text-gray-500"
                }`}
            onClick={onClick}
        >
            <div
                className={`flex items-center ${isCollapsed ? "justify-center" : "gap-2"
                    }`}
            >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <IconComponent 
                        color={isActive ? "#2563eb" : "#6b7280"} 
                        width={24}
                        height={24}
                    />
                </div>
                {!isCollapsed && (
                    <div className="flex items-center gap-2">
                        <span className="text-base">{label}</span>
                        {badgeCount > 0 && (
                            <span className="bg-red-600 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center leading-none text-center">
                                {badgeCount > 99 ? "99+" : badgeCount}
                            </span>
                        )}
                    </div>
                )}
            </div>
            {hasPlus && !isCollapsed && (
                <div 
                    className="w-6 h-6 flex items-center justify-end text-gray-400 hover:text-gray-700 transition-colors"
                    onClick={(e) => {
                        if (onPlusClick) {
                            e.preventDefault();
                            e.stopPropagation();
                            onPlusClick();
                        }
                    }}
                >
                    <span className="text-xl leading-none">+</span>
                </div>
            )}
        </div>
    );

    return href ? <Link href={href}>{content}</Link> : content;
};

export default MenuItem;
