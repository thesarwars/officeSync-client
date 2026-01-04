/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { IoClose } from "react-icons/io5";
import TeamForm from "./TeamForm";

interface MobileTeamSheetProps {
  onClose: () => void;
  team?: any;
  isAnimating: boolean;
}

const MobileTeamSheet: React.FC<MobileTeamSheetProps> = ({ onClose, team, isAnimating }) => {
  return (
    <div
      className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-gray-200 shadow-[0px_-4px_20px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto transition-transform duration-300 ease-out ${
        isAnimating ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-3xl">
        <h1 className="text-lg font-semibold text-gray-950">
          {team ? "Edit team" : "Create a new team"}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <IoClose className="w-6 h-6 text-gray-950" />
        </button>
      </div>

      <div className="p-4 pb-8">
        <p className="text-sm text-gray-600 mb-6 font-medium">
          {team 
            ? "Update your team settings and identifier"
            : "Create a new team to manage separate cycles, workflows and notifications"}
        </p>
        <TeamForm team={team} onSuccess={onClose} isMobile={true} />
      </div>
    </div>
  );
};

export default MobileTeamSheet;
