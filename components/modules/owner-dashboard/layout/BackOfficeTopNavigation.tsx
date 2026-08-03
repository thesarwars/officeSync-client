"use client";

import React from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import logo from "@/public/assets/auth/brandLogo.png";

interface BackOfficeTopNavigationProps {
  onMenuClick: () => void;
}

/**
 * Mobile header for the back-office shell (EPIC-06, STORY-038).
 *
 * Forked from OwnerTopNavigation rather than reused, purely to drop its settings gear.
 * That gear linked to `/settings/profile`, a customer-app route backed by the customer
 * `user` slice — which is empty for a staff session. A staff-only operator tapping it
 * would be bounced to `/login` by the proxy, and an operator who also held a customer
 * session would be handed the *customer's* profile page from inside the staff panel. That
 * is precisely the surface BackOfficeTopbar exists to remove on desktop, so it cannot stay
 * on mobile. See ADR-001: the two identities share no UI.
 */
const BackOfficeTopNavigation = ({ onMenuClick }: BackOfficeTopNavigationProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 lg:hidden">
      <div className="h-full px-4 flex items-center justify-between">
        <button
          onClick={onMenuClick}
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={24} className="text-gray-700" />
        </button>

        <div className="flex items-center">
          <Image src={logo} alt="OfficeSync" width={145} height={52} priority />
        </div>

        {/* Spacer, keeping the logo optically centred now the settings gear is gone. */}
        <div className="w-10" aria-hidden="true" />
      </div>
    </header>
  );
};

export default BackOfficeTopNavigation;
