import React from "react";

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}

const DetailRow: React.FC<DetailRowProps> = ({ 
  label, 
  children, 
  className = "", 
  labelClassName = "" 
}) => {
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
