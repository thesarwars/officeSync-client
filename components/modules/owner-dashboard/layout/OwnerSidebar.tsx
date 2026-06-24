"use client";

import React, { useState } from "react";
import OwnerCollapsedSidebar from "./OwnerCollapsedSidebar";
import OwnerOpenSidebar from "./OwnerOpenSidebar";

const OwnerSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      {/* Tablet/laptop (LG) — always collapsed */}
      <OwnerCollapsedSidebar className="block xl:hidden" />

      {/* Desktop (XL) — toggleable */}
      {isCollapsed ? (
        <OwnerCollapsedSidebar
          className="hidden xl:flex"
          showToggle
          onToggle={() => setIsCollapsed(false)}
        />
      ) : (
        <OwnerOpenSidebar
          className="hidden xl:flex"
          onToggle={() => setIsCollapsed(true)}
        />
      )}
    </>
  );
};

export default OwnerSidebar;
