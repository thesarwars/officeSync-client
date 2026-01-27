/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import DesktopTeamModal from "./DesktopTeamModal";
import MobileTeamSheet from "./MobileTeamSheet";

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  team?: any;
}

const CreateTeamModal: React.FC<CreateTeamModalProps> = ({ isOpen, onClose, team }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => {
      window.removeEventListener("resize", checkDesktop);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      const frameId = requestAnimationFrame(() => {
        setIsAnimating(true);
      });
      return () => cancelAnimationFrame(frameId);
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

  // if (!isOpen) return null;
  if (!isOpen && !isAnimating) return null;

  return (
    <div className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center lg:p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      {isDesktop ? (
        <DesktopTeamModal key={team?.id || "new"} onClose={handleClose} team={team} />
      ) : (
        <MobileTeamSheet
          key={team?.id || "new"}
          onClose={handleClose}
          team={team}
          isAnimating={isAnimating}
        />
      )}
    </div>
  );
};

export default CreateTeamModal;

