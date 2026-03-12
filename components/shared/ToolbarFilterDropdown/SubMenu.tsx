import React from "react";

interface SubMenuProps {
  children: React.ReactNode;
  className?: string;
}

const SubMenu = ({ children, className = "" }: SubMenuProps) => (
  <div
    className={`sm:absolute sm:right-full sm:top-[-4px] sm:mr-1 sm:min-w-[200px] sm:shadow-xl sm:border sm:animate-in sm:slide-in-from-right-2 bg-white rounded-lg border-gray-200 py-1.5 ring-1 ring-black/5 ${className}
    relative w-full shadow-none border-t border-b border-gray-50 my-1 animate-in fade-in duration-200`}
  >
    {children}
  </div>
);

export default React.memo(SubMenu);
