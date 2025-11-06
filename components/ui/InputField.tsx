import React, { forwardRef } from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-base font-normal text-gray-950">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full h-12 px-3.5 py-3.5 border border-gray-200 rounded-lg text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent ${
            error ? "border-red-500" : ""
          } ${className || "w-full h-12 px-3.5 py-3.5"}`}
          {...props}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

InputField.displayName = "InputField";

export default InputField;
