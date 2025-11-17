import { useState } from "react";
import Calendar from "react-calendar";
import { FaCalendarAlt } from "react-icons/fa";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { FormData } from "@/types/projects/Projects";
import "react-calendar/dist/Calendar.css";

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
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const handleDateChange = (date: Date | Date[] | null) => {
    if (date && !Array.isArray(date)) {
      setSelectedDate(date);
      setIsOpen(false);
      // Update the form value
      const event = {
        target: {
          name,
          value: date.toISOString().split('T')[0],
        },
      };
      register(name).onChange(event);
    }
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <p className="text-sm text-gray-950">{label}</p>}
      <div className="relative">
        <input
          {...register(name)}
          type="text"
          placeholder={placeholder}
          value={selectedDate ? selectedDate.toLocaleDateString() : ""}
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
            />
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-500">{error.message}</span>}
    </div>
  );
};

export default DatePicker;
