"use client";

import React from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { formatDate } from "./utils";

interface CancelPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  planName: string;
  /** End of the period already paid for; access runs until then. */
  currentPeriodEnd: string | null;
}

/**
 * Confirmation for cancelling a paid plan (EPIC-07, STORY-042).
 *
 * Deliberately not `DeleteConfirmationModal`: that one makes the user type
 * CONFIRM, which is right for destroying data and wrong here. Cancelling stops a
 * renewal — the workspace keeps working until the period it already paid for runs
 * out, nothing is deleted, and the whole thing is undone by one click on Resume.
 * Friction proportional to the consequence.
 */
const CancelPlanModal = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  planName,
  currentPeriodEnd,
}: CancelPlanModalProps) => {
  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div data-portal="true" className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-950">Cancel {planName}?</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3 text-sm text-gray-600">
          <p>
            {currentPeriodEnd ? (
              <>
                Your workspace keeps everything on {planName} until{" "}
                <span className="font-medium text-gray-900">{formatDate(currentPeriodEnd)}</span>, the end of
                the period you have already paid for. It will not renew after that.
              </>
            ) : (
              <>Your workspace keeps everything on {planName} until the end of the period you have already paid for.</>
            )}
          </p>
          <p>
            After that it moves to the Free plan. <span className="font-medium text-gray-900">Nothing is deleted</span>{" "}
            — anything over the Free limits becomes read-only until you upgrade again.
          </p>
          <p>You can undo this at any time before it takes effect.</p>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="h-10 px-4 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Keep my plan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="h-10 px-4 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
          >
            {isLoading && <ImSpinner2 className="w-4 h-4 animate-spin" />}
            Cancel plan
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CancelPlanModal;
