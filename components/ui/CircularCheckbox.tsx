import React from "react";

interface CircularCheckboxProps {
    checked?: boolean;
    onChange?: () => void;
    className?: string;
    isLoading?: boolean;
}

const CircularCheckbox: React.FC<CircularCheckboxProps> = ({
    checked = false,
    onChange,
    className = "",
    isLoading = false,
}) => {
    return (
        <div
            onClick={!isLoading ? onChange : undefined}
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                isLoading 
                    ? "border-blue-400 cursor-not-allowed" 
                    : checked
                        ? "bg-white border-blue-600 cursor-pointer"
                        : "bg-white border-gray-300 hover:border-gray-400 cursor-pointer"
            } ${className}`}
        >
            {isLoading ? (
                <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            ) : checked ? (
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
            ) : null}
        </div>
    );
};

export default CircularCheckbox;
