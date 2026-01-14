"use client";
import { useState, useRef, useLayoutEffect, useCallback, useEffect } from "react";

interface DropdownPosition {
    top: number;
    left: number;
}

export const useDropdown = (dropdownWidth: number = 192) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const toggleDropdown = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDropdownOpen((prev) => !prev);
    }, []);

    const closeDropdown = useCallback(() => {
        setIsDropdownOpen(false);
    }, []);

    useLayoutEffect(() => {
        if (isDropdownOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + window.scrollY,
                left: rect.right - dropdownWidth,
            });
        }
    }, [isDropdownOpen, dropdownWidth]);

    const handleClickOutside = useCallback((event: MouseEvent) => {
        if (
            dropdownRef.current &&
            !dropdownRef.current.contains(event.target as Node) &&
            buttonRef.current &&
            !buttonRef.current.contains(event.target as Node)
        ) {
            closeDropdown();
        }
    }, [closeDropdown]);

    useEffect(() => {
        if (isDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isDropdownOpen, handleClickOutside]);

    return {
        isDropdownOpen,
        dropdownPosition,
        buttonRef,
        dropdownRef,
        toggleDropdown,
        closeDropdown,
    };
};
