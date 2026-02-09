"use client";
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { IoClose } from "react-icons/io5";
import MemberForm from "./MemberForm";
import { UnifiedMember } from "./types";

interface MemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberToEdit?: UnifiedMember | null;
}

const MemberModal: React.FC<MemberModalProps> = ({
  isOpen,
  onClose,
  memberToEdit,
}) => {
  const isUpdateMode = useMemo(() => !!memberToEdit && memberToEdit.status === "Active", [memberToEdit]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = requestAnimationFrame(() => setIsAnimating(true));
      return () => cancelAnimationFrame(timer);
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsAnimating(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      onClose();
      timeoutRef.current = null;
    }, 300);
  }, [onClose]);

if (!isOpen && !isAnimating) return null;

  const title = isUpdateMode ? "Update Member" : "Add New Member";

  return (
    <div className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Desktop View */}
      {isDesktop && (
        <div className="hidden lg:block relative w-[464px] bg-white rounded-2xl border border-gray-200 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
          <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-3 px-6">
            <h2 className="text-xl font-medium text-gray-950 pt-6">
              {title}
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
            >
              <IoClose className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <MemberForm 
            memberToEdit={memberToEdit} 
            onSuccess={handleClose} 
            variant="desktop" 
          />
        </div>
      )}

      {/* Mobile View */}
      {!isDesktop && (
        <div
          className={`lg:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-gray-200 shadow-[0px_-4px_20px_0px_rgba(0,0,0,0.1)] max-h-[90vh] overflow-y-auto transition-transform duration-300 ease-out ${isAnimating ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-3xl">
            <h2 className="text-lg font-semibold text-gray-950">
              {title}
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <IoClose className="w-6 h-6 text-gray-950" />
            </button>
          </div>

          <MemberForm 
            memberToEdit={memberToEdit} 
            onSuccess={handleClose} 
            variant="mobile" 
          />
        </div>
      )}
    </div>
  );
};

export default MemberModal;
