import React from "react";

interface CircularCheckboxProps {
    checked?: boolean;
    onChange?: () => void;
    className?: string;
}

const CircularCheckbox: React.FC<CircularCheckboxProps> = ({
    checked = false,
    onChange,
    className = "",
}) => {
    return (
        <div
            onClick={onChange}
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${checked
                ? "bg-white border-blue-600"
                : "bg-white border-gray-300 hover:border-gray-400"
                } ${className}`}
        >
            {checked && (
                <div className="w-3 h-3 rounded-full bg-blue-600 "></div>
            )}
        </div>
    );
};

export default CircularCheckbox;
