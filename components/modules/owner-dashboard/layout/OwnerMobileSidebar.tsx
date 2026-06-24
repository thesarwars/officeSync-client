"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import logo from "@/public/assets/auth/brandLogo.png";
import OwnerNav from "./OwnerNav";

interface OwnerMobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const OwnerMobileSidebar = ({ isOpen, onClose }: OwnerMobileSidebarProps) => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleEscapeKey);
    return () => document.removeEventListener("keydown", handleEscapeKey);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 lg:hidden transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-[280px] max-w-[80vw] bg-white z-60 lg:hidden flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-gray-100 shrink-0">
          <Image src={logo} alt="OfficeSync" width={120} height={40} />
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close menu"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Nav */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full">
          <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Owner Pannel
          </p>
          <OwnerNav onNavigate={onClose} />
        </div>

        {/* Return to the main app */}
        <div className="shrink-0 border-t border-gray-200 px-4 py-3">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>Back to user Pannel</span>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default OwnerMobileSidebar;
