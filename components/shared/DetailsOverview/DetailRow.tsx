import React from "react";

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}

const DetailRow = ({ 
  label, 
  children, 
  className = "", 
  labelClassName = "" 
}: DetailRowProps) => {
  return (
    <>
      <span className={`text-sm text-gray-600 ${labelClassName}`}>
        {label}
      </span>
      <div className={className}>
        {children}
      </div>
    </>
  );
};

export default DetailRow;
