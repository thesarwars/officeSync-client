import React, { useState } from "react";
import { FaCheck, FaXmark } from "react-icons/fa6";

interface EditableFieldProps {
  value: string;
  onUpdate: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({
  value,
  onUpdate,
  placeholder = "Add",
  multiline = false,
  className = "",
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState("");

  const startEditing = () => {
    setIsEditing(true);
    setTempValue(value);
  };

  const saveEditing = () => {
    onUpdate(tempValue);
    setIsEditing(false);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setTempValue("");
  };

  if (isEditing) {
    return (
      <div
        className={`flex ${
          multiline ? "flex-col" : "items-center"
        } gap-2 ${className}`}
      >
        {multiline ? (
          <textarea
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            className="border-b border-gray-200 focus:border-blue-500 focus:outline-none py-1 text-sm resize-none"
            autoFocus
            rows={3}
            placeholder={placeholder}
          />
        ) : (
          <input
            type="text"
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            className="flex-1 border-b border-gray-200 focus:border-blue-500 focus:outline-none py-1 text-sm"
            autoFocus
            placeholder={placeholder}
          />
        )}
        <div className="flex gap-2">
          <button
            onClick={saveEditing}
            className="text-green-600 hover:text-green-800"
          >
            <FaCheck size={14} />
          </button>
          <button
            onClick={cancelEditing}
            className="text-red-600 hover:text-red-800"
          >
            <FaXmark size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={startEditing}
      className={`text-sm pl-2 text-gray-500 hover:text-gray-700 w-fit ${
        multiline ? "text-left" : ""
      } ${className}`}
    >
      {value || placeholder}
    </button>
  );
};

export default EditableField;
