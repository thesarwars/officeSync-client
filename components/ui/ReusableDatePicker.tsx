/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import Calendar from "react-calendar";
import { Control, Controller, FieldError, FieldValues, Path } from "react-hook-form";
import "react-calendar/dist/Calendar.css";
import DateIconSVGComponent from "@/public/assets/dashboard-svg/DateIcon";

// type CalendarValue = Date | null;

interface ReusableDatePickerProps<TFieldValues extends FieldValues = FieldValues> {
  label?: string;
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  error?: FieldError;
  placeholder?: string;
  className?: string;
  isUpward?: boolean;
  rules?: any;
}

const ReusableDatePicker = <TFieldValues extends FieldValues = FieldValues>({
  label,
  control,
  name,
  error,
  placeholder = "Select date",
  className = "",
  isUpward = false,
  rules,
}: ReusableDatePickerProps<TFieldValues>) => {
  const [isOpen, setIsOpen] = useState(false);

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split('-');
    // Format as MM/DD/YYYY without timezone conversion
    return `${month}/${day}/${year}`;
  };

  const parseLocalDate = (dateString: string | null): Date | null => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day); // month is 0-indexed
  };

  return (
    <div className={`relative ${className}`}>
      {label && <p className="text-sm text-gray-950 mb-1">{label}</p>}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field }) => {
          const handleDateChange = (value: any) => {
            if (value instanceof Date) {
              // Format as YYYY-MM-DD using local date to avoid timezone issues
              const year = value.getFullYear();
              const month = String(value.getMonth() + 1).padStart(2, '0');
              const day = String(value.getDate()).padStart(2, '0');
              field.onChange(`${year}-${month}-${day}`);
              setIsOpen(false);
            }
          };

          return (
            <div className="relative">
              <input
                type="text"
                readOnly
                value={field.value ? formatDate(field.value) : ""}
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
                <div className={`absolute left-0 right-0 sm:right-auto z-50 bg-white border border-gray-200 rounded-lg shadow-lg max-w-full md:max-w-[320px] ${isUpward ? "bottom-full mb-1" : "top-full mt-1"
                  }`}>
                  <div className="overflow-x-auto">
                    <Calendar
                      onChange={handleDateChange}
                      value={field.value ? parseLocalDate(field.value) : null}
                      selectRange={false}
                      className="border-0"
                    />
                  </div>
                  {/* Clear Button Footer */}
                  <div className="p-2 border-t border-gray-100 flex justify-end bg-gray-50/50">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        field.onChange(null);
                        setIsOpen(false);
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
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