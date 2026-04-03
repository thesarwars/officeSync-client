"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (checkboxValue?: boolean) => void;
  title?: string;
  message?: string;
  isLoading?: boolean;
  confirmButtonName?: string;
  checkboxLabel?: string;
}

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Confirmation",
  message = "Are you sure you want to delete this item? This action cannot be undone.",
  isLoading = false,
  confirmButtonName = "Delete",
  checkboxLabel,
}: DeleteConfirmationModalProps) => {
  const [confirmText, setConfirmText] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  if (!isOpen || typeof document === "undefined") return null;

  const isConfirmDisabled = confirmText !== "CONFIRM" || isLoading;

  const handleClose = () => {
    setConfirmText("");
    onClose();
  };

  return createPortal(
    <div 
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-medium text-gray-900">{title}</h2>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            disabled={isLoading}
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600 leading-relaxed">
            {message}
          </p>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Enter a <span className="text-red-600 font-bold">CONFIRM</span> to proceed <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type CONFIRM here"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
              disabled={isLoading}
              autoFocus
            />
          </div>

          {checkboxLabel && (
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setIsChecked(!isChecked);
              }}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => setIsChecked(e.target.checked)}
                className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500 cursor-pointer"
                disabled={isLoading}
              />
              <span className="text-sm text-gray-700 select-none">{checkboxLabel}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isConfirmDisabled) {
                onConfirm(isChecked);
                setConfirmText("");
                setIsChecked(false);
              }
            }}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-400 min-w-[80px] disabled:cursor-not-allowed"
            disabled={isConfirmDisabled}
          >
            {isLoading ? (
              <>
                <ImSpinner2 className="w-4 h-4 animate-spin" />
                <span>{confirmButtonName === "Delete" ? "Deleting..." : `${confirmButtonName}ing...`}</span>
              </>
            ) : (
              confirmButtonName
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DeleteConfirmationModal;
