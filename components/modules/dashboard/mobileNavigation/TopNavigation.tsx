"use client";

import React from "react";
import Image from "next/image";
import { Menu, Search } from "lucide-react";
import logo from "@/public/assets/auth/brandLogo.png"
interface TopNavigationProps {
    onMenuClick: () => void;
    onSearchClick: () => void;
}

const TopNavigation = ({ onMenuClick, onSearchClick }: TopNavigationProps) => {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 lg:hidden">
            <div className="h-full px-4 flex items-center justify-between">
                {/* Hamburger Menu */}
                <button
                    onClick={onMenuClick}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Open menu"
                >
                    <Menu size={24} className="text-gray-700" />
                </button>

                {/* Logo */}
                <div className="flex items-center">
                    <Image src={logo} alt="OfficeSync" width={145} height={52} priority />
                </div>

                {/* Search Icon */}
                <button
                    onClick={onSearchClick}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Search"
                >
                    <Search size={24} className="text-gray-700" />
                </button>
            </div>
        </header>
    );
};

export default TopNavigation;
