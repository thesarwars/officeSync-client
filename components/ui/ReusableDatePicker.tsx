/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Calendar from "react-calendar";
import { Control, Controller, FieldError } from "react-hook-form";
import "react-calendar/dist/Calendar.css";
import DateIconSVGComponent from "@/public/assets/dashboard-svg/DateIcon";

type CalendarValue = Date | null;

interface ReusableDatePickerProps {
  label?: string;
  control: Control<any>;
  name: string;
  error?: FieldError;
  placeholder?: string;
  className?: string;
}

const ReusableDatePicker: React.FC<ReusableDatePickerProps> = ({
  label,
  control,
  name,
  error,
  placeholder = "Select date",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const formatDate = (date: CalendarValue): string => {
    if (date instanceof Date) {
      return date.toLocaleDateString();
    }
    return "";
  };

  const parseLocalDate = (dateString: string): Date => {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day); // month is 0-indexed
  };

  return (
    <div className={`relative ${className}`}>
      {label && <p className="text-sm text-gray-950 mb-1">{label}</p>}
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const handleDateChange = (value: any) => {
            if (value instanceof Date) {
              field.onChange(value.toISOString().split('T')[0]); // Format as YYYY-MM-DD
              setIsOpen(false);
            }
          };

          return (
            <div className="relative">
              <input
                type="text"
                readOnly
                value={field.value ? formatDate(parseLocalDate(field.value)) : ""}
                placeholder={placeholder}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full h-12 px-3 pr-10 rounded-lg text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 cursor-pointer ${error ? "border-red-500" : "border border-gray-200"
                  }`}
              />
              <DateIconSVGComponent
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 cursor-pointer "
                onClick={() => setIsOpen(!isOpen)}
              />

              {isOpen && (
                <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <Calendar
                    onChange={handleDateChange}
                    value={field.value ? parseLocalDate(field.value) : null}
                    selectRange={false}
                    className="border-0"
                  />
                </div>
              )}
            </div>
          );
        }}
      />

      {error && (
        <span className="text-xs text-red-500">{String(error.message)}</span>
      )}
    </div>
  );
};

export default ReusableDatePicker;
