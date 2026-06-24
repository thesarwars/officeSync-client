"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { TriangleAlert } from "lucide-react";
import { Plan } from "@/components/modules/dashboard/settings/BillingAndPlans/types";

interface DeletePlanModalProps {
  isOpen: boolean;
  plan: Plan | null;
  onClose: () => void;
  onConfirm: (plan: Plan) => void;
}

const CONFIRM_WORD = "CONFIRM";

const DeletePlanModal = ({
  isOpen,
  plan,
  onClose,
  onConfirm,
}: DeletePlanModalProps) => {
  // The parent remounts this modal (via `key`) on each open, so a fresh
  // empty input is guaranteed without a reset effect.
  const [text, setText] = useState("");

  if (!isOpen || !plan || typeof document === "undefined") return null;

  const canDelete = text.trim() === CONFIRM_WORD;

  const handleConfirm = () => {
    if (!canDelete) return;
    onConfirm(plan);
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-red-50 text-red-600 shrink-0">
              <TriangleAlert className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-gray-950">
                Delete Plan
              </h2>
              <p className="text-sm text-gray-500">
                This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6">
          <p className="text-sm text-gray-600">
            You are about to permanently delete the{" "}
            <span className="font-semibold text-gray-900">{plan.name}</span>{" "}
            plan. Subscribers on this plan will need to be migrated.
          </p>

          <p className="mt-4 text-sm text-gray-600">
            Type{" "}
            <span className="font-semibold text-gray-900">{CONFIRM_WORD}</span>{" "}
            to confirm.
          </p>
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
            placeholder={CONFIRM_WORD}
            className="mt-2 w-full h-11 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
          />

          <div className="flex items-center justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-lg text-sm font-medium text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!canDelete}
              className="h-11 px-5 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Delete Plan
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default DeletePlanModal;
