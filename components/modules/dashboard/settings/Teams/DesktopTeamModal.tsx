/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { IoClose } from "react-icons/io5";
import TeamForm from "./TeamForm";

interface DesktopTeamModalProps {
  onClose: () => void;
  team?: any;
}

const DesktopTeamModal: React.FC<DesktopTeamModalProps> = ({ onClose, team }) => {
  return (
    <div className="relative w-full max-w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <IoClose className="w-6 h-6 text-gray-950" />
      </button>

      <TeamForm team={team} onSuccess={onClose} isMobile={false} />
    </div>
  );
};

export default DesktopTeamModal;
