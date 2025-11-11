import { useState } from "react";
import Calendar from "react-calendar";
import { FaCalendarAlt } from "react-icons/fa";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { FormData } from "@/types/projects/Projects";
import "react-calendar/dist/Calendar.css";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface DatePickerProps {
  label?: string;
  register: UseFormRegister<FormData>;
  name: keyof FormData;
  error?: FieldErrors<FormData>[keyof FormData];
  placeholder?: string;
  className?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  register,
  name,
  error,
  placeholder = "Select",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Value>(null);

  const handleDateChange = (value: Value) => {
    if (value && !Array.isArray(value)) {
      // Single date selection
      setSelectedDate(value);
      setIsOpen(false);

      // Update the form value
      const event = {
        target: {
          name,
          value: value.toISOString().split("T")[0],
        },
      };
      register(name).onChange(event);
    } else if (Array.isArray(value) && value[0]) {
      // Date range - take the first date
      setSelectedDate(value[0]);
      setIsOpen(false);

      const event = {
        target: {
          name,
          value: value[0].toISOString().split("T")[0],
        },
      };
      register(name).onChange(event);
    }
  };

  const displayValue =
    selectedDate && !Array.isArray(selectedDate)
      ? selectedDate.toLocaleDateString()
      : "";

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <p className="text-sm text-gray-950">{label}</p>}
      <div className="relative">
        <input
          {...register(name)}
          type="text"
          placeholder={placeholder}
          value={displayValue}
          readOnly
          onClick={() => setIsOpen(!isOpen)}
          className="w-[360px] h-12 px-3 pr-10 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
        />
        <div
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          <FaCalendarAlt className="w-4 h-4 text-gray-500" />
        </div>

        {isOpen && (
          <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
            <Calendar
              onChange={handleDateChange}
              value={selectedDate}
              className="border-0"
              selectRange={false}
            />
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-500">{error.message}</span>}
    </div>
  );
};

export default DatePicker;
