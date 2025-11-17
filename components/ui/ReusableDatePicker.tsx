/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Calendar from "react-calendar";
import { FaCalendarAlt } from "react-icons/fa";
import { UseFormRegister, FieldError } from "react-hook-form";
import "react-calendar/dist/Calendar.css";

type CalendarValue = Date | null;

interface ReusableDatePickerProps {
  label?: string;
  register: UseFormRegister<any>;
  name: string;
  error?: FieldError;
  placeholder?: string;
  className?: string;
}

const ReusableDatePicker: React.FC<ReusableDatePickerProps> = ({
  label,
  register,
  name,
  error,
  placeholder = "Select date",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<CalendarValue>(null);

  const handleDateChange = (value: any) => {
    if (value instanceof Date) {
      setSelectedDate(value);
      setIsOpen(false);
    }
  };

  const formatDate = (date: CalendarValue): string => {
    if (date instanceof Date) {
      return date.toLocaleDateString();
    }
    return "";
  };

  return (
    <div className={`relative ${className}`}>
      {label && <p className="text-sm text-gray-950 mb-1">{label}</p>}
      <div className="relative">
        <input
          {...register(name)}
          type="text"
          readOnly
          value={formatDate(selectedDate)}
          placeholder={placeholder}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-[360px] h-12 px-3 pr-10 rounded-lg  text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 cursor-pointer ${
            error ? "border-red-500" : "border border-gray-200"
          }`}
        />
        <FaCalendarAlt
          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <Calendar
            onChange={handleDateChange}
            value={selectedDate}
            selectRange={false}
            className="border-0"
          />
        </div>
      )}

      {error && (
        <span className="text-xs text-red-500">{String(error.message)}</span>
      )}
    </div>
  );
};

export default ReusableDatePicker;
