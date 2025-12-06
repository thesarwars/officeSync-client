"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface MobileBackButtonProps {
    title: string;
    actionButton?: React.ReactNode;
}

const MobileBackButton = ({ title, actionButton }: MobileBackButtonProps) => {
    const router = useRouter();

    return (
        <div className="lg:hidden ps-4 pe-4 border-b border-gray-200 py-3 flex items-center justify-between gap-3 pt-20 md:pt-5 bg-white w-full">
            <div className="flex items-center gap-3">
                <button
                    onClick={() => router.back()}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 border border-gray-100 p-1 hover:bg-gray-100 transition-colors"
                    aria-label="Go back"
                >
                    <ChevronLeft size={20} className="text-gray-700" />
                </button>
                <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
            </div>
            {actionButton && <div>{actionButton}</div>}
        </div>
    );
};

export default MobileBackButton;
