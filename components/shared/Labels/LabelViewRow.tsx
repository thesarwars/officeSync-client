"use client";

import React from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { COL_TEMPLATE } from "./LabelFormRow";
import type { Label } from "./types";

interface LabelViewRowProps {
  label: Label;
  index: number;
  onEdit: (label: Label) => void;
  onDelete: (id: string) => void;
}

const LabelViewRow = ({ label, index, onEdit, onDelete }: LabelViewRowProps) => {
  return (
    <div
      className={`${COL_TEMPLATE} gap-2 px-3 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${
        index % 2 === 1 ? "bg-black/2" : ""
      }`}
    >
      {/* Name */}
      <div className="flex items-center gap-2 min-w-0">
        <div
          className="w-7 h-7 shrink-0 flex items-center justify-center rounded-full overflow-hidden"
          style={{ backgroundColor: `${label?.color}20`, color: label?.color }}
        >
          {label?.icon ? (
            <div className="text-base">
              {React.createElement(getLibraryIcon(label?.icon) || "span")}
            </div>
          ) : (
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: label?.color }} />
          )}
        </div>
        <span className="text-sm text-gray-950 font-medium truncate">{label?.name}</span>
      </div>

      {/* Usage */}
      <div className="text-sm text-gray-600 truncate">{label?.usage || "0"}</div>

      {/* Last Applied */}
      <div className="text-sm text-gray-600 truncate">{label?.lastApplied || "Never"}</div>

      {/* Created */}
      <div className="text-sm text-gray-600 truncate">
        {new Date(label.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={() => onEdit(label)}
          className="p-1.5 hover:bg-green-50 text-green-500 hover:text-green-700 rounded-lg transition-all"
          title="Edit Label"
        >
          <LuPencil size={16} />
        </button>
        <button
          onClick={() => onDelete(label?.id)}
          className="p-1.5 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-lg transition-all"
          title="Delete Label"
        >
          <LuTrash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default LabelViewRow;
